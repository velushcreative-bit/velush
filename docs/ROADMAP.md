# VELUSH Website Roadmap

This roadmap tracks the work required to move from the original brand preview to a tested production store. Phases 1–3 now have an initial code implementation in this repository, but they are not considered complete until configured and verified in a VELUSH-owned staging project.

## Phase 0 — Brand and operational approval

- [ ] Confirm the final VELUSH logo, colours, typography and writing style.
- [ ] Approve original product and campaign photography.
- [ ] Confirm the launch catalogue, prices, sizes, colours and SKU conventions.
- [ ] Approve delivery coverage, fees, returns/exchanges, privacy and terms.
- [ ] Confirm the business owner, admin operators and support channels.
- [ ] Keep all Splayd-only branding and store details out of the production storefront.

## Phase 1 — Storefront foundation (implemented; staging validation required)

- [x] Responsive home and catalogue pages.
- [x] Product detail page with size/colour variant selection.
- [x] Category filtering, search and sorting.
- [x] Cart persistence in the visitor's browser.
- [ ] Add verified VELUSH products, photography and descriptions.
- [ ] Complete responsive, keyboard and screen-reader testing.

## Phase 2 — Commerce foundation (implemented; staging validation required)

- [x] Supabase schema for categories, products, variants, orders and order items.
- [x] Server-side COD order creation, price validation and stock reservation.
- [x] Idempotency handling for checkout retries.
- [x] Turnstile verification and origin checks in the guest order function.
- [x] Cancellation guard and one-time stock restoration for eligible unshipped orders.
- [ ] Configure VELUSH-owned Supabase and Turnstile projects.
- [ ] Add real request rate limiting at a controlled edge.
- [ ] Test out-of-stock, concurrent checkout, cancellation and retry scenarios.

## Phase 3 — Admin dashboard (implemented; operational testing required)

- [x] Supabase Auth admin sign-in and app-metadata role check.
- [x] Row Level Security policies for commerce data.
- [x] Product create/edit/archive and product image upload.
- [x] Variant, SKU and stock management.
- [x] Order fulfilment and COD payment-status management.
- [x] Customer directory based on order records.
- [x] Responsive admin dashboard layout with sidebar navigation.
- [ ] Provision named VELUSH admin accounts and test least-privilege access.
- [ ] Test administrative stock changes during active checkout.
- [ ] Add a stock movement/audit history before multiple staff members manage inventory.

## Phase 4 — Operational completeness

- [ ] Add order status history and audit records for administrative changes.
- [ ] Add a proper returns/exchanges workflow and associated stock treatment.
- [ ] Add order search, filters and pagination for larger order histories.
- [ ] Add customer communication and order notification workflows.
- [ ] Add backup and recovery procedures for database and uploaded product media.

## Phase 5 — Payment options and customer features

- [ ] Review eligibility and commercial terms for approved Bangladesh payment providers.
- [ ] Implement provider-specific server-side payment creation, callback verification, refunds and reconciliation only after merchant onboarding.
- [ ] Consider optional customer accounts, order tracking, wishlist, reviews and coupons after the core purchase flow is stable.

## Phase 6 — Production launch

- [ ] Complete `docs/LAUNCH-CHECKLIST.md`.
- [ ] Complete privacy, policy, accessibility, performance, SEO and security reviews.
- [ ] Confirm domain, HTTPS, rate limiting, monitoring and backups.
- [ ] Run end-to-end staging tests without charging real customers.
- [ ] Launch only after the project owner approves the complete purchase journey.
