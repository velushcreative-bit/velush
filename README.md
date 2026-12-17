# VELUSH — Premium Clothing Store

> A luxury-minimal e-commerce storefront for VELUSH, a Bangladesh-based clothing brand.

## Brand direction

VELUSH is focused on premium everyday clothing with a clean, refined presentation. The website's visual direction is:

- **Style:** Luxury Minimal
- **Primary palette:** White, black, and restrained metallic-silver accents
- **Brand identity:** The VELUSH angular silver "V" emblem and spaced wordmark
- **Photography:** Editorial fashion imagery, clean product photography, and full-width campaign banners
- **Product focus:** T-shirts, polo shirts, shirts, sweatshirts, hoodies, and future clothing collections
- **Market:** Bangladesh
- **Currency:** BDT (৳)

## Project goals

The goal is to build a complete, responsive VELUSH online store with a polished shopping experience inspired by the structure and merchandising patterns of established fashion e-commerce sites.

Planned storefront capabilities:

- Responsive homepage with campaign hero/banner
- Main navigation and product categories
- New arrivals, featured products, and collection sections
- Product listing and product detail pages
- Product images, descriptions, prices, available sizes, colours, and stock status
- Shopping cart and checkout flow
- Customer order and contact information collection
- Bangladesh-focused delivery and payment options, subject to provider setup
- Brand story, contact, FAQ, shipping, return, privacy, and terms pages
- Search, filtering, and sorting where supported by the chosen platform

Planned administration capabilities:

- Secure product and collection management
- Inventory and order management
- Customer order review and status updates
- Role-protected administrative access

These are project goals, not a claim that every feature is already implemented.

## Current repository status

This repository currently contains an uploaded Shopify storefront snapshot supplied for use as a development reference. It is **not yet a complete, production-ready VELUSH store**.

The existing homepage HTML and supporting assets still contain source-store branding, metadata, external asset references, product links, and Shopify-specific routes. They must be audited and adapted before public deployment.

### Current top-level structure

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
```

### Important implementation notes

- `index.html` is a captured storefront homepage, not a complete Shopify theme package.
- The repository does not currently include the standard complete Shopify theme directories such as `layout/`, `templates/`, `sections/`, `snippets/`, `config/`, and `locales/`.
- The existing HTML references remote assets and commerce routes. A local static preview does not provide a working product database, cart, customer account, checkout, or order-processing backend by itself.
- The current repository does not contain the previously proposed Supabase schema, server functions, or a complete custom admin backend.
- Checkout scripts and payment UI references are not proof that payment processing is configured or approved for VELUSH.

## Adaptation and development plan

1. **Audit the source snapshot** — map the HTML, CSS, JavaScript, external dependencies, routes, forms, and checkout-related code.
2. **Separate source-store dependencies** — identify source branding, product data, remote assets, tracking scripts, app integrations, and routes.
3. **Apply VELUSH identity** — replace source-store identity with VELUSH brand copy, logo, metadata, colours, typography, and VELUSH-owned product imagery.
4. **Refine the storefront** — optimize responsive layouts, navigation, product cards, collection presentation, accessibility, and performance.
5. **Build the commerce foundation** — select and configure the actual commerce backend, product catalogue, inventory, cart, checkout, and order workflow.
6. **Secure integrations** — keep private credentials server-side; configure payment and delivery providers only with valid VELUSH-owned accounts and credentials.
7. **Test before launch** — verify mobile and desktop layouts, links, forms, cart, checkout, payment callbacks, order handling, SEO metadata, and security.
8. **Deploy** — connect the approved VELUSH domain and production services after testing is complete.

## Security and ownership

- Never commit passwords, private API keys, service-role keys, payment secrets, access tokens, or customer personal data.
- Do not reuse the source store's customer data, merchant credentials, payment configuration, analytics identifiers, or private integrations.
- Use only code covered by the permission granted to VELUSH and assets that VELUSH owns, has licensed, or is otherwise authorized to use. Permission to use code does not automatically grant rights to logos, product photography, copy, fonts, or other third-party assets.
- Review every third-party script and dependency before retaining it.
- Validate all customer input and perform privileged operations on a trusted server, not solely in browser JavaScript.
- Use HTTPS and appropriate access controls for production services.

## Development status

**Status: Adaptation in progress.**

The repository is currently a source storefront snapshot and reference. VELUSH branding, its own product catalogue, a production commerce backend, and end-to-end checkout must be completed and tested before the site is presented as a live online store.

---

Built for **VELUSH** — Premium Wear.
