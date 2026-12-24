# VELUSH manual test plan

| Area | Test | Expected result |
|---|---|---|
| Catalogue | Open home page before adding products | Clear empty state; no invented products or prices |
| Catalogue | Add a published product with stock | Product appears in shop and category filter |
| Search | Search product name and description | Matching products remain visible |
| Sort | Sort by newest and price | Results reorder correctly |
| Product | Select a size/colour variant | Correct price and available quantity display |
| Cart | Add the same variant twice | One line increments quantity |
| Cart | Update quantity/remove line | Bag and count update |
| Checkout | Place COD order with valid details and Turnstile action `velush_checkout` | Order created and confirmation number shown |
| Pricing | Modify local cart price in devtools | Server-calculated database price wins |
| Stock | Attempt quantity above stock | Order rejected without partial stock deduction |
| Concurrency | Two checkouts for final available unit | One order succeeds; the other receives out-of-stock response |
| Delivery | Test totals ৳3,499 / ৳3,500 / ৳3,501 | 80/130 delivery under threshold; free delivery only above ৳3,500 |
| Admin | Sign in as an ordinary authenticated user | Admin role check denies access |
| Admin | Sign in as app_metadata admin | Dashboard loads with products, inventory and orders |
| Inventory | Update stock | Storefront availability and stock totals update |
| Cancellation | Cancel a new, confirmed or processing order once | Reserved items are returned to stock exactly once |
| Cancellation | Try to cancel shipped or delivered order | Database rejects transition; use a returns workflow instead |
| Cancellation | Try to reopen cancelled order | Database rejects transition |
| Idempotency | Retry a completed checkout with the same request ID | Original order is returned; no duplicate order or stock deduction |
| Idempotency | Submit two copies of the same request concurrently | At most one order is created and stock is deducted once |
| Privacy | Anonymous query orders/order_items | No rows / permission denied |
| RLS | Anonymous query draft products | No draft product rows returned |
| RLS | Non-admin attempts product write | Database denies operation |
