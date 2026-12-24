# VELUSH Phase 1–3: known limitations

This is an initial implementation, not a production launch approval.

## Security and operations still required

- Add real per-IP and per-phone checkout rate limiting at an edge that controls the public hostname. Cloudflare Turnstile is a bot challenge, not a rate limiter, and request Origin checks are not authentication.
- Test the database migration and Edge Function in a VELUSH-owned Supabase staging project. No live project credentials are included.
- The admin dashboard currently loads the latest 500 orders. Delivered-sales and customer summaries are therefore a recent operational snapshot, not a lifetime/accounting report. Add database aggregates and pagination before the store outgrows this limit.
- Inventory changes are direct admin updates to variant stock. Before multiple staff members operate the store, add a stock movement/audit table and a transactional adjustment workflow that coordinates with checkout reservations.
- The database protects cancellation (cancelled orders cannot be reopened; shipped/delivered orders cannot be cancelled; eligible cancellation restores reserved stock once). The general order lifecycle is not yet a complete state machine. Add and test allowed transitions such as new → confirmed → processing → shipped → delivered.
- Add order status history, delivery notifications, returns/exchanges, refund handling, backups and a recovery test.
- Verify all customer-facing phone/WhatsApp details and legal/policy language with the VELUSH owner. The included policies are drafts.
- Pin third-party script versions and review external dependencies before production.

## Payment scope

Only Cash on Delivery is implemented. No bKash, Nagad, card or other online payment integration is included. Implement online payments only after VELUSH has an approved merchant account and a provider-specific server-side flow with callback verification, idempotency, refunds and reconciliation.

## Test status

Static checks are not a substitute for staging tests. The implementation has not been connected to a real Supabase project, tested with live provider credentials, or tested through a production browser/E2E suite.
