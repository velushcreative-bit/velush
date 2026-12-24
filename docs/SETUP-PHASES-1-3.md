# VELUSH setup guide — Phases 1–3

Follow these steps in order. Do not accept real orders until the full test checklist has passed.

## 1. Supabase project

1. Create a Supabase project for VELUSH.
2. In the Supabase Dashboard, open **Project Settings → API** (or the API Keys page in the current dashboard).
3. Copy the project URL and the public publishable key (or legacy anon key).
4. Edit `assets/js/config.js`:

```js
window.VELUSH_CONFIG = Object.freeze({
  supabaseUrl: "https://YOUR_PROJECT_REF.supabase.co",
  supabasePublishableKey: "YOUR_PUBLIC_PUBLISHABLE_OR_ANON_KEY",
  turnstileSiteKey: "YOUR_CLOUDFLARE_TURNSTILE_SITE_KEY"
});
```

The key in this file must be the public key. Never use a Supabase secret/service-role key in browser code.

## 2. Apply the database migration

Run the complete SQL file below in the Supabase SQL Editor, or apply it with the Supabase CLI:

`supabase/migrations/202612240001_velush_store.sql`

The migration creates categories, products, product variants, orders, order items, indexes, stock-maintenance triggers, Row Level Security policies and the public product image bucket. It seeds only the five known VELUSH categories, not fictional products.

## 3. Create an administrator

1. In Supabase Dashboard, open **Authentication → Users**.
2. Invite or create the owner's account using an email address controlled by VELUSH.
3. After the user exists, run this SQL in the SQL Editor, replacing the email with the exact admin account email:

```sql
update auth.users
set raw_app_meta_data = coalesce(raw_app_meta_data, '{}'::jsonb)
  || jsonb_build_object('role', 'admin')
where email = 'owner@example.com';
```

4. Sign out and sign in again at `/admin.html` so the refreshed session contains the role claim.
5. Never grant this role from the browser or from `user_metadata`. Only a trusted project owner should set `app_metadata.role`.

The admin page is not hidden security; all authorization is enforced again by database RLS policies.

## 4. Configure Cloudflare Turnstile

1. Create a Turnstile widget in the Cloudflare dashboard.
2. Add the production hostname. For the standard GitHub Pages site, this is the hostname `velushcreative-bit.github.io`; if using a custom domain, add that hostname too.
3. Copy the Turnstile **site key** into `assets/js/config.js`.
4. Keep the Turnstile **secret key** on the server only.

## 5. Configure and deploy the order Edge Function

Install and authenticate the Supabase CLI, then link the local folder to the VELUSH project. From the repository root:

```bash
supabase login
supabase link --project-ref YOUR_PROJECT_REF
supabase db push
supabase secrets set SERVICE_ROLE_KEY="YOUR_SUPABASE_SECRET_OR_SERVICE_ROLE_KEY"
supabase secrets set TURNSTILE_SECRET_KEY="YOUR_TURNSTILE_SECRET_KEY"
supabase secrets set ALLOWED_ORIGIN="https://velushcreative-bit.github.io"
supabase functions deploy create-order
```

`ALLOWED_ORIGIN` is an origin only: scheme + hostname, with no path or trailing slash. For the usual GitHub Pages URL `https://velushcreative-bit.github.io/velush/`, the origin is `https://velushcreative-bit.github.io`. Change it when the production domain changes.

The function's JWT gateway check is disabled in `supabase/config.toml` because it handles guest checkout. The function then requires the exact allowed origin, a one-time Turnstile response for the `velush_checkout` action, and server-side database validation. Do not remove these checks. Turnstile does not replace rate limiting. Configure real per-IP and per-phone rate limits at an edge you control before launch. The default `github.io` Pages hostname is not automatically behind a Cloudflare WAF; a custom domain/proxy or a different edge-hosting arrangement is required for that layer.

If the Supabase project exposes a different privileged server key name, set that value as the custom Edge Function secret `SERVICE_ROLE_KEY`. It must never be copied into the frontend configuration.

## 6. Add real products

Open `/admin.html`, sign in and use **Products** to add each product. The current storefront does not include fake/sample prices or placeholder products.

For each product, enter:
- Confirmed product name and category.
- Accurate description and fabric/care details.
- Approved price in BDT.
- A VELUSH-owned or properly licensed product photograph (JPG, PNG or WebP, max 5 MB).
- Publishing status.

Then open **Inventory** and create a variant for each available combination of size, colour and SKU. Enter the actual stock quantity. Products with no active, in-stock variants cannot be purchased.

## 7. Delivery setup

The initial code uses the previously specified rates:
- Inside Dhaka: ৳80.
- Outside Dhaka: ৳130.
- Free delivery when subtotal is greater than ৳3,500.

The calculation exists in both the checkout display and the database order function. The database is authoritative. If the owner changes the policy, update both places and test boundary values: ৳3,499, ৳3,500 and ৳3,501. The current free-delivery rule is strictly **above** ৳3,500, not equal to it.

## 8. Test before launch

Use a staging project and test at least these cases:

- Product list, product detail, search, category filter and sort.
- Product image upload and public image visibility.
- Add, change quantity and remove cart lines.
- Checkout with valid and invalid Bangladesh phone numbers.
- Inside Dhaka, outside Dhaka and free-delivery totals.
- Tampered browser price/quantity values; the database must use its own price and stock.
- Two simultaneous attempts to buy the final unit; only one should succeed.
- Turnstile missing, expired and failed token.
- Order appears in admin with the correct item snapshot and total.
- Admin can update status and mark COD payment paid after collection.
- Cancel a new, confirmed or processing order and verify its reserved stock is restored exactly once.
- Attempt to cancel a shipped or delivered order; the database must reject it.
- Attempt to reopen a cancelled order; the database must reject it.
- Retry a successful checkout with the same idempotency key; the original order must be returned without a second stock deduction.
- Anonymous visitors cannot read orders, customer data or draft products.
- A normal authenticated customer cannot write products, inventory or orders.
- A non-admin account cannot open the admin dashboard.
- Mobile layout, keyboard navigation, console errors and all links.

## 9. Policies and legal information

The pages in `policies/` are draft templates. Confirm the delivery estimates, return/exchange rules, business identity, support channel, customer data retention and applicable Bangladesh legal requirements before launch. The current templates do not replace legal review.

## 10. Supported payment method

The checkout currently creates Cash on Delivery orders only. It does not process bKash, Nagad, cards or SSLCOMMERZ payments. Add online payment only after the merchant account is approved and a provider-specific server-side payment creation, callback verification, idempotency, refund and reconciliation flow has been implemented.
