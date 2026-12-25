# VELUSH admin dashboard prototype

This PR is intentionally scoped to the **admin dashboard UI only**.

## Demo login

- Username: \`admin\`
- Password: \`1234\`

These credentials are hard-coded in \`assets/js/admin-demo.js\` for a temporary visual/interaction prototype. Anyone can inspect the public JavaScript and bypass the login. It is not authentication and must not protect real store data. Do not enter real customer information, credentials, orders, or payment data.

## What works in this prototype

- Dashboard overview with summary cards, sales illustration, stock overview and recent orders.
- Orders page with status tabs, text search, date filter and order status editing.
- Products page with local demo add/edit actions.
- Customers, finance, messages, calendar, reports, history and support preview pages.
- CSV export of the fictional demo orders.
- Notification panel and mobile sidebar.
- Demo changes persist in the current browser using localStorage; the login session is stored in sessionStorage.

## What is not connected

There is no Supabase, server, database, payment gateway, actual customer directory, message service, inventory service, or order fulfilment integration in this PR. All visible records are fictional sample data. Data is stored only in the browser where the page is opened.

## Next integration phase

Replace the demo credential check and local browser storage with Supabase Auth and database queries. Enforce administrator permissions with Row Level Security and server-side checks. Add inventory audit history and test order status transitions before real staff use the dashboard.
