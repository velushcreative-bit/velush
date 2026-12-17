# Splayd Storefront Snapshot

> **Repository note:** This repository is named `velush`, but the uploaded storefront files currently identify the website as **Splayd**. The homepage title, Open Graph metadata, logo references, and canonical URL point to [https://splayd.com.bd/](https://splayd.com.bd/). Confirm the intended brand before treating this repository as the final VELUSH website.

## Overview

This repository currently contains a captured Shopify storefront homepage and a collection of supporting theme and app assets. It is best treated as a **storefront snapshot / reference export**, not as a complete, independently deployable e-commerce application or a complete Shopify theme source package.

The captured homepage includes:
- A Splayd-branded storefront with a winter-focused promotional section.
- Featured and popular product sections, category navigation, and product cards.
- Links to product pages, collection pages, the shopping cart, and customer account routes.
- Informational pages such as About Us, Contact Us, FAQ, and Our Outlets.
- Links to shipping, refund, privacy, and terms policies.

The captured HTML contains **842 distinct product URL paths** and **22 distinct collection URL paths**. These are links found in the uploaded homepage markup; they should not be treated as a verified count of currently active products or collections in the live store.

## Technology and integrations visible in the upload

- **Shopify:** The page uses Shopify storefront markup, theme assets, hosted media, and Shopify checkout routes.
- **Theme assets:** The repository includes CSS and JavaScript files associated with the captured storefront theme.
- **Checkout customization:** `app-form/runtime` contains browser-side checkout code that supports a Cash on Delivery default and provides UI/redirect handling for bKash and SSLCommerz payment choices.
- **Shopify app assets:** The homepage references integrations/assets associated with eSolver COD Checkout, Judge.me, EComposer, EcomRise, Avada SEO, QuickLink, SEOWill, and Fontify.

The presence of a payment option or app script in this snapshot does **not** prove that a live payment gateway or order flow is fully configured. Merchant credentials, provider approval, Shopify app settings, and the live checkout environment must be verified separately.

## Repository structure

```text
.
├── README.md
├── index.html
├── exit-interstitial.js
├── app-form/
│   └── runtime
├── check out/
│   └── preloads.js
└── cdn/
    ├── shop/
    │   └── t 18/
    │       ├── asset/
    │       └── complied accet/
    └── wpm/
        └── b1b817b58w23c01da5p32c70472mbc3c83ddm.js
```

### Key files and folders

| Path | Purpose |
|---|---|
| `index.html` | Captured storefront homepage. Its metadata identifies the site as Splayd. |
| `cdn/shop/t 18/asset/` | Shopify theme stylesheets and JavaScript assets. |
| `cdn/shop/t 18/complied accet/` | Compiled theme CSS files included in the upload. |
| `cdn/wpm/` | Shopify web-pixel / storefront runtime asset. |
| `app-form/runtime` | Checkout payment-choice UI and redirect integration code. |
| `check out/preloads.js` | Checkout resource preload script. |
| `exit-interstitial.js` | Shopify exit-interstitial navigation script. |

## Preview and deployment limitations

This repository is **not currently a self-contained online shop**.

The captured page references assets hosted on the Splayd domain and Shopify/CDN services. Product, collection, account, cart, and checkout links also rely on Shopify routes and services. As a result:

- Opening `index.html` locally may show a partial preview, but some resources and interactions depend on the live external services.
- Publishing this folder to GitHub Pages may serve the static HTML, but it will not provide a working Shopify store, product database, customer accounts, order processing, or payment processing by itself.
- Deploying the current folder to another static host does not replace the Shopify backend or its app configuration.

For a production Shopify storefront, use the relevant Shopify store and its theme/app configuration. A complete Shopify theme source package is needed for normal theme development and installation; this snapshot does not include the standard full theme structure such as `layout/`, `templates/`, `sections/`, `snippets/`, `config/`, and `locales/`.

## Not included in the current repository

The current file tree does not contain the Supabase implementation described in the previous README. In particular, it does not currently include:

- A `supabase/` directory or SQL schema.
- Supabase Edge Function source for order creation or payment initialization.
- A custom Supabase-backed admin dashboard.
- A standalone server-side product, inventory, or order API.

Do not assume these features are available until their source code and live configuration are added and tested.

## Security and maintenance

- Never commit private API keys, service-role keys, payment secrets, passwords, or access tokens.
- Keep payment credentials in the appropriate trusted server-side or provider-managed configuration, not in public browser code.
- Verify every payment method in the live Shopify checkout before accepting real orders.
- Check external app subscriptions, permissions, and configuration in the Shopify admin.
- Keep the repository's name, README, page metadata, logo, canonical URL, and actual storefront branding consistent.

## Current status

This repository documents the uploaded Shopify storefront snapshot as it exists now. It should be reviewed and its branding clarified before it is presented as the final VELUSH production website.
