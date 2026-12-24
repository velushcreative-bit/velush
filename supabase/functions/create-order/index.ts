import { createClient } from "npm:@supabase/supabase-js@2";

const allowedOrigin = Deno.env.get("ALLOWED_ORIGIN") ?? "";
const turnstileSecret = Deno.env.get("TURNSTILE_SECRET_KEY") ?? "";
const supabaseUrl = Deno.env.get("SUPABASE_URL") ?? "";
const serviceRoleKey = Deno.env.get("SERVICE_ROLE_KEY") ?? Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") ?? "";

const corsHeaders = (origin: string | null) => ({
  "Access-Control-Allow-Origin": origin && origin === allowedOrigin ? origin : allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin"
});

const reply = (body: Record<string, unknown>, status: number, origin: string | null) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders(origin), "Content-Type": "application/json", "Cache-Control": "no-store" }
  });

const readBodyWithLimit = async (request: Request, maxBytes: number) => {
  if (!request.body) return "";
  const reader = request.body.getReader();
  const chunks: Uint8Array[] = [];
  let totalBytes = 0;
  try {
    while (true) {
      const { done, value } = await reader.read();
      if (done) break;
      totalBytes += value.byteLength;
      if (totalBytes > maxBytes) {
        await reader.cancel();
        throw new Error("REQUEST_BODY_TOO_LARGE");
      }
      chunks.push(value);
    }
  } finally {
    reader.releaseLock();
  }
  const body = new Uint8Array(totalBytes);
  let offset = 0;
  for (const chunk of chunks) {
    body.set(chunk, offset);
    offset += chunk.byteLength;
  }
  return new TextDecoder("utf-8", { fatal: true }).decode(body);
};

Deno.serve(async (request) => {
  const origin = request.headers.get("Origin");
  if (request.method === "OPTIONS") return new Response("ok", { headers: corsHeaders(origin) });
  if (request.method !== "POST") return reply({ error: "Method not allowed." }, 405, origin);
  if (!allowedOrigin || origin !== allowedOrigin) return reply({ error: "Request origin is not allowed." }, 403, origin);
  if (!turnstileSecret || !supabaseUrl || !serviceRoleKey) {
    return reply({ error: "Checkout is not fully configured. Please contact the store administrator." }, 503, origin);
  }
  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 16000) return reply({ error: "Request is too large." }, 413, origin);

  try {
    let rawBody: string;
    try {
      rawBody = await readBodyWithLimit(request, 16000);
    } catch (error) {
      if (error instanceof Error && error.message === "REQUEST_BODY_TOO_LARGE") {
        return reply({ error: "Request is too large." }, 413, origin);
      }
      return reply({ error: "Invalid request encoding." }, 400, origin);
    }
    let body: Record<string, unknown>;
    try {
      const parsed = JSON.parse(rawBody);
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        return reply({ error: "Invalid checkout request." }, 400, origin);
      }
      body = parsed as Record<string, unknown>;
    } catch {
      return reply({ error: "Invalid checkout request." }, 400, origin);
    }
    if (typeof body.website === "string" && body.website.trim()) return reply({ error: "Unable to process this request." }, 400, origin);
    if (typeof body.turnstile_token !== "string" || !body.turnstile_token) return reply({ error: "Complete the security check and try again." }, 400, origin);

    const verification = new FormData();
    verification.append("secret", turnstileSecret);
    verification.append("response", body.turnstile_token);
    const remoteIp = request.headers.get("cf-connecting-ip");
    if (remoteIp) verification.append("remoteip", remoteIp);
    const verifyResponse = await fetch("https://challenges.cloudflare.com/turnstile/v0/siteverify", {
      method: "POST", body: verification
    });
    if (!verifyResponse.ok) return reply({ error: "Security verification is temporarily unavailable." }, 503, origin);
    const verificationResult = await verifyResponse.json();
    const expectedHost = new URL(allowedOrigin).hostname;
    if (!verificationResult.success || verificationResult.hostname !== expectedHost || verificationResult.action !== "velush_checkout") {
      return reply({ error: "Security verification failed. Please try again." }, 400, origin);
    }

    const idempotencyKey = String(body.idempotency_key ?? "");
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(idempotencyKey)) {
      return reply({ error: "Invalid checkout request ID. Refresh checkout and try again." }, 400, origin);
    }
    if (!Array.isArray(body.items) || body.items.length < 1 || body.items.length > 20) {
      return reply({ error: "Your bag is empty or contains too many items." }, 400, origin);
    }
    const safeItems = body.items.map((item: Record<string, unknown>) => ({
      variant_id: String(item.variant_id ?? ""),
      quantity: Number(item.quantity)
    }));
    if (safeItems.some((item: {variant_id:string;quantity:number}) =>
      !/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(item.variant_id) ||
      !Number.isInteger(item.quantity) || item.quantity < 1 || item.quantity > 10)) {
      return reply({ error: "One or more cart items are invalid." }, 400, origin);
    }

    const admin = createClient(supabaseUrl, serviceRoleKey, {
      auth: { autoRefreshToken: false, persistSession: false }
    });
    const { data, error } = await admin.rpc("place_guest_order", {
      p_customer_name: String(body.customer_name ?? ""),
      p_phone: String(body.phone ?? ""),
      p_email: body.email ? String(body.email) : null,
      p_address: String(body.address ?? ""),
      p_delivery_zone: String(body.delivery_zone ?? ""),
      p_notes: body.notes ? String(body.notes) : null,
      p_items: safeItems,
      p_idempotency_key: idempotencyKey
    });
    if (error) {
      console.error("place_guest_order failed:", error.message);
      return reply({ error: error.code === "22023" ? error.message : "We could not complete the order. Please review your details and try again." }, 400, origin);
    }
    return reply(data as Record<string, unknown>, 200, origin);
  } catch (error) {
    console.error("create-order failed:", error);
    return reply({ error: "We could not complete the order. Please try again." }, 400, origin);
  }
});
