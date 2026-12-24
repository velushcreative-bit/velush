# VELUSH — Premium Wear

VELUSH is a Bangladesh-focused clothing brand project with a restrained, premium visual direction. This repository now contains the original brand foundation plus the first three implementation phases for a catalogue-led storefront and Cash on Delivery ordering.

> **Launch status:** this is still a development build. The storefront and admin dashboard require a configured Supabase project, real approved product data, deployed Edge Function secrets, and staging tests before they can accept real orders. Do not treat a successful GitHub Pages deployment as a production-ready store.

## What is included

### Phase 1 — Storefront
- Responsive VELUSH homepage with the existing campaign banner.
- Product catalogue loaded from Supabase, with category filtering, search and sorting.
- Product detail pages with size/colour variants, live availability and pricing.
- Shopping bag stored locally in the visitor's browser.
- Draft shipping, returns and privacy pages that require owner review.

### Phase 2 — Commerce foundation
- Guest checkout with Cash on Delivery only.
- Server-side price, delivery fee and stock validation.
- Database transaction locks for variant stock reservation.
- Checkout idempotency to reduce duplicate orders after retries.
- Cloudflare Turnstile bot challenge on the guest checkout function.
- Database rules for cancelling eligible unshipped orders and restoring reserved stock once.

### Phase 3 — Admin dashboard
- Supabase Auth sign-in for provisioned administrators.
- Admin-only database access enforced by Row Level Security and the `app_metadata.role = admin` claim.
- Product creation, editing, archiving and image uploads.
- Variant/SKU and stock management.
- Order fulfilment and Cash on Delivery payment-status management.
- Customer directory derived from order records.
- A dashboard overview with catalogue, order, sales and inventory summaries.

## Technology and hosting

- Static frontend: HTML, CSS and native JavaScript modules.
- Hosting: GitHub Pages can publish the frontend, but it does not provide a database, authentication, server-side functions or order processing.
- Backend: Supabase Database, Auth, Storage and Edge Functions.
- Checkout protection: Cloudflare Turnstile. Turnstile is bot mitigation, not a complete rate limiter.

The package does not add a Shopify implementation. Keep one commerce architecture rather than mixing Shopify checkout with this custom Supabase backend.

## Repository structure

```text
.
├── index.html
├── product.html
├── cart.html
├── checkout.html
├── admin.html
├── assets/
│   ├── css/
│   │   ├── styles.css          # original brand-preview styles
│   │   ├── store.css           # storefront and commerce-page styles
│   │   └── admin.css           # admin workspace dashboard
│   ├── images/
│   │   └── velush-home-banner.webp  # retained existing campaign banner
│   └── js/
│       ├── main.js             # original preview interactions
│       ├── config.js           # public Supabase and Turnstile config only
│       ├── client.js
│       ├── store.js
│       ├── product.js
│       ├── cart.js
│       ├── checkout.js
│       └── admin.js
├── policies/                   # draft policy pages; owner review required
├── supabase/
│   ├── config.toml
│   ├── migrations/
│   └── functions/create-order/
├── docs/
│   ├── ROADMAP.md
│   ├── LAUNCH-CHECKLIST.md
│   ├── SETUP-PHASES-1-3.md
│   └── TEST-PLAN.md
├── reference/splayd-source/    # reference material only; not loaded by the storefront
└── THIRD-PARTY-NOTICES.md
```

## Local development

Serve the repository from its root folder. Do not open the HTML files directly because the JavaScript uses ES modules.

```bash
python -m http.server 8000
```

Open `http://localhost:8000`.

## Required setup before testing checkout or admin

1. Create a VELUSH-owned Supabase project.
2. Set the project's URL, public publishable/anon key and Turnstile site key in `assets/js/config.js`.
3. Apply `supabase/migrations/202612240001_velush_store.sql`.
4. Provision the first administrator using the owner-only instructions in `docs/SETUP-PHASES-1-3.md`.
5. Set the Edge Function secrets and deploy `create-order`.
6. Use the staging checklist in `docs/TEST-PLAN.md` before taking any real order.
7. Add only verified VELUSH products, photographs, descriptions, prices, variants, SKUs and stock.
8. Complete and approve all policy, contact, delivery and customer-support information.

See [the setup guide](docs/SETUP-PHASES-1-3.md), [the test plan](docs/TEST-PLAN.md), and [the launch checklist](docs/LAUNCH-CHECKLIST.md).

## Important security boundaries

- `assets/js/config.js` may contain only the public Supabase publishable/anon key and the public Turnstile site key.
- Never commit Supabase secret/service-role keys, Turnstile secret keys, passwords, private customer exports or merchant credentials.
- The admin role must be granted by a trusted project owner through Supabase `app_metadata`. Do not grant it from browser code or user-editable metadata.
- Keep Row Level Security enabled. Do not add a public write policy for orders, products, variants or customer records.
- Checkout uses server-side database logic; browser-supplied prices and totals are not authoritative.
- Configure effective request rate limits at an edge you control before public launch. The default GitHub Pages hostname is not automatically protected by a Cloudflare WAF.
- The initial release supports COD only. bKash, Nagad, cards and other online payments are not implemented.
- Customer names, phone numbers, email addresses and delivery addresses are private order information. Restrict access and retention.

## Design and imagery references

See [the VELUSH design and image reference pack](docs/DESIGN-REFERENCE-PACK.md) for product-photo samples from the `velush-demo` repository, homepage campaign guidance, external visual references and asset-rights checks. The samples are reference material only and are not live catalogue products.

## Product and asset rights

The project owner has stated that Splayd's IT department permitted reuse of some website code. The original source files remain in `reference/splayd-source/` for reference and are not loaded by the VELUSH storefront. That statement does not establish rights to Splayd logos, photography, copy, customer data, merchant settings or third-party services. Keep written permission and confirm its scope before adapting any reference material. See `THIRD-PARTY-NOTICES.md`.

---

**VELUSH — Premium Wear**
