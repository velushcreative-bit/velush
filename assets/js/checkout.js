import { supabase, isConfigured, money, escapeHTML, setupCommon, getCart, saveCart, cartSubtotal } from "./client.js";
setupCommon();
const form = document.querySelector("#checkout-form");
const summary = document.querySelector("#checkout-summary");
const message = document.querySelector("#checkout-message");
const submit = document.querySelector("#place-order-button");
let turnstileToken = "";
let isSubmitting = false;
let fallbackCheckoutSignature = "";
let fallbackCheckoutId = "";
const config = window.VELUSH_CONFIG || {};
let cart = getCart();

const getCheckoutRequestId = () => {
  const signature = JSON.stringify(cart
    .map((item) => ({ variant_id: String(item.variant_id || ""), quantity: Number(item.quantity) }))
    .sort((a, b) => a.variant_id.localeCompare(b.variant_id)));
  const storageKey = "velush-checkout-request";
  try {
    const saved = JSON.parse(sessionStorage.getItem(storageKey) || "null");
    if (saved?.signature === signature && /^[0-9a-f-]{36}$/i.test(saved.id || "")) return saved.id;
    const id = crypto.randomUUID();
    sessionStorage.setItem(storageKey, JSON.stringify({ signature, id }));
    return id;
  } catch {
    if (fallbackCheckoutSignature !== signature || !fallbackCheckoutId) {
      fallbackCheckoutSignature = signature;
      fallbackCheckoutId = crypto.randomUUID();
    }
    return fallbackCheckoutId;
  }
};

const renderSummary = () => {
  if (!cart.length) { summary.innerHTML = `<p class="form-note">Your bag is empty. <a href="index.html#shop">Continue shopping</a>.</p>`; submit.disabled = true; return; }
  summary.innerHTML = cart.map((item) => `<div class="order-summary-item"><span>${item.quantity} × ${escapeHTML(item.name)} <small>${escapeHTML(item.variant_label || "")}</small></span><strong>${money(Number(item.unit_price) * Number(item.quantity))}</strong></div>`).join("") + `<div class="summary-row"><span>Subtotal</span><strong>${money(cartSubtotal(cart))}</strong></div><div class="summary-row"><span>Delivery</span><span id="delivery-display">Choose area</span></div><div class="summary-row total"><span>Total</span><strong id="total-display">${money(cartSubtotal(cart))}</strong></div>`;
};
const refreshLiveCart = async () => {
  if (!cart.length || !isConfigured || !supabase) return;
  const ids = cart.map((item) => item.variant_id).filter(Boolean);
  if (!ids.length) return;
  const { data, error } = await supabase.from("product_variants")
    .select("id,product_id,size,color,sku,stock,price_override,products(name,price,image_url)")
    .in("id", ids);
  if (error) { message.textContent = "We could not verify current prices and stock. Please try again."; message.classList.add("error"); submit.disabled = true; return; }
  const byId = new Map((data || []).map((v) => [v.id, v]));
  cart = cart.map((line) => {
    const live = byId.get(line.variant_id);
    if (!live) return { ...line, unavailable: true };
    return { ...line, name: live.products?.name || line.name, image_url: live.products?.image_url || line.image_url,
      unit_price: Number(live.price_override ?? live.products?.price ?? line.unit_price),
      variant_label: [live.size, live.color].filter(Boolean).join(" / "), stock: live.stock, unavailable: false };
  });
  saveCart(cart);
  renderSummary();
  if (cart.some((line) => line.unavailable || line.quantity > line.stock)) {
    message.textContent = "An item in your bag is no longer available in the selected quantity. Return to your bag to update it.";
    message.classList.add("error"); submit.disabled = true;
  }
};
renderSummary();
refreshLiveCart();
form.delivery_zone.addEventListener("change", () => {
  const subtotal = cartSubtotal(cart);
  const delivery = subtotal > 3500 ? 0 : form.delivery_zone.value === "dhaka" ? 80 : form.delivery_zone.value === "outside_dhaka" ? 130 : 0;
  document.querySelector("#delivery-display").textContent = form.delivery_zone.value ? money(delivery) : "Choose area";
  document.querySelector("#total-display").textContent = money(subtotal + delivery);
});

const renderTurnstile = () => {
  const container = document.querySelector("#turnstile-container");
  if (!config.turnstileSiteKey || config.turnstileSiteKey.startsWith("YOUR_")) {
    container.innerHTML = `<p class="form-note">Checkout security is not configured yet. Add a Cloudflare Turnstile site key in assets/js/config.js before accepting orders.</p>`;
    return;
  }
  const tryRender = () => {
    if (!window.turnstile) return false;
    window.turnstile.render(container, { sitekey: config.turnstileSiteKey, action: "velush_checkout", callback: (token) => { turnstileToken = token; }, "expired-callback": () => { turnstileToken = ""; } });
    return true;
  };
  if (!tryRender()) {
    const timer = setInterval(() => { if (tryRender()) clearInterval(timer); }, 250);
    setTimeout(() => clearInterval(timer), 12000);
  }
};
renderTurnstile();

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  if (isSubmitting) return;
  message.className = "form-message";
  if (!cart.length) { message.textContent = "Your bag is empty."; message.classList.add("error"); return; }
  if (!isConfigured || !supabase) { message.textContent = "Supabase is not configured. Orders cannot be submitted yet."; message.classList.add("error"); return; }
  if (cart.some((line) => line.unavailable || line.quantity > line.stock)) { message.textContent = "Please update unavailable or out-of-stock items in your bag."; message.classList.add("error"); return; }
  if (!turnstileToken) { message.textContent = "Please complete the checkout security check."; message.classList.add("error"); return; }
  if (!form.reportValidity()) return;
  const payload = {
    customer_name: form.customer_name.value.trim(),
    phone: form.phone.value.trim(),
    email: form.email.value.trim() || null,
    address: form.address.value.trim(),
    delivery_zone: form.delivery_zone.value,
    notes: form.notes.value.trim() || null,
    website: form.website.value,
    turnstile_token: turnstileToken,
    idempotency_key: getCheckoutRequestId(),
    items: cart.map((item) => ({ variant_id: item.variant_id, quantity: item.quantity }))
  };
  isSubmitting = true;
  submit.disabled = true;
  submit.textContent = "Submitting order…";
  try {
    const { data, error } = await supabase.functions.invoke("create-order", { body: payload });
    if (error || data?.error) {
      message.textContent = data?.error || error?.message || "We could not place your order. Please try again.";
      message.classList.add("error");
      if (window.turnstile) window.turnstile.reset();
      turnstileToken = "";
      return;
    }
    saveCart([]);
    try { sessionStorage.removeItem("velush-checkout-request"); } catch { /* Best effort. */ }
    form.hidden = true;
    summary.innerHTML = `<div class="empty-state"><span class="empty-mark">V</span><h3>Thank you.</h3><p>Your order number is <strong>${escapeHTML(data.order_number)}</strong>.</p><p>Order total: <strong>${money(data.total)}</strong></p><p>The VELUSH team will contact you to confirm delivery.</p><a class="button button-dark" href="index.html">Return to VELUSH</a></div>`;
    message.textContent = data.replayed ? "Your previous order was confirmed." : "Your order has been placed.";
    message.classList.add("success");
  } catch (error) {
    message.textContent = "We could not confirm the result of checkout. You may safely retry this request.";
    message.classList.add("error");
    if (window.turnstile) window.turnstile.reset();
    turnstileToken = "";
  } finally {
    isSubmitting = false;
    if (!form.hidden) {
      submit.disabled = false;
      submit.innerHTML = 'Place COD order <span>↗</span>';
    }
  }
});
