# VELUSH — Premium Wear

VELUSH is a clothing brand project focused on a calm, refined and easy-to-use online shopping experience. The visual direction is **luxury minimal**: black, white, soft neutrals and restrained silver details.

This repository is the starting point for the VELUSH website. It includes an original brand preview and keeps the Splayd code shared with the project owner in a separate reference folder.

[![Architecture diagram of velushcreative-bit/velush](https://gitdiagram.com/velushcreative-bit/velush/diagram.png)](https://gitdiagram.com/velushcreative-bit/velush?utm_source=readme&utm_medium=picture)
[![Architecture diagram](https://gitdiagram.com/diagram-badge.svg)](https://gitdiagram.com/velushcreative-bit/velush?utm_source=readme&utm_medium=badge)

## What is here right now?

The homepage is an early **brand and storefront preview**, not a finished online shop.

The current preview includes:

- A VELUSH wordmark treatment and responsive navigation.
- An editorial-style homepage with a black, white and silver visual direction.
- A separate interactive VELUSH Virtual Fashion Showroom at `showroom.html`, with a featured model, selectable side looks, swipe/drag navigation and a product-information panel.
- A responsive campaign hero with editable HTML copy and a three-image product-photo composition.
- Early collection categories for T-shirts, polos and everyday layers.
- A short explanation of the VELUSH design approach.
- A mobile navigation menu, basic accessibility support and a persistent light/dark theme switch.
- Lightweight 3D-inspired scroll reveals and desktop-only pointer effects, throttled to animation frames.
- Mobile-first layouts with reduced decorative motion, lazy-loaded secondary hero images and accessible touch targets.
- No external JavaScript libraries or build tools.

The collection cards describe the planned direction only. They are not real product listings.

## What is not ready yet?

The current preview does **not** accept orders. These features still need to be designed, connected and tested:

- Real product information, sizes, colours, prices and stock.
- Product detail and collection pages.
- A working shopping cart.
- Customer accounts and order history.
- Secure checkout and payment processing.
- Order management and inventory tools.
- Delivery, return, privacy and other store policies.
- Customer support details and official social links.

Do not present this preview as a live store or collect customer payments through it.

## Design direction

| Area | VELUSH direction |
|---|---|
| Brand feel | Refined, simple and modern |
| Colours | Black, white, warm neutrals and subtle silver |
| Typography | Clear sans-serif text with editorial serif accents |
| Product focus | T-shirts, polos, shirts and everyday layers |
| Main market | Bangladesh |
| Currency for the future store | BDT (৳), subject to final commerce setup |
| Experience | Responsive, straightforward and accessible |

The current wordmark is a temporary text treatment. Add the approved VELUSH logo and brand assets when they are ready.

## Project structure

```text
.
├── index.html
├── showroom.html
├── assets/
│   ├── css/
│   │   ├── styles.css
│   │   └── showroom.css
│   └── js/
│       ├── main.js
│       └── showroom.js
├── docs/
│   ├── LAUNCH-CHECKLIST.md
│   └── ROADMAP.md
├── reference/
│   └── splayd-source/
│       └── (source files shared for reference)
├── THIRD-PARTY-NOTICES.md
├── .editorconfig
├── .gitignore
└── .nojekyll
```

## Run the preview on your computer

You do not need Node.js, a package manager or a build step for the current preview.

1. Download or clone this repository.
2. Open the project folder in VS Code.
3. Open a terminal in the project folder.
4. Run:

```bash
python -m http.server 8000
```

5. Visit [http://localhost:8000](http://localhost:8000).

You can also open index.html directly in a browser, but a local server is better for testing.

## Publishing the preview

The current homepage is a static website and can be published with GitHub Pages or another static host. GitHub Pages will only publish the preview; it does not provide product management, a database, customer accounts, orders or payment processing.

For a real Shopify store, the project needs a complete Shopify theme source (Liquid layouts, templates, sections, snippets, settings and locale files) and the store's own Shopify configuration. A captured homepage is not a replacement for that theme.

## How the Splayd reference code is handled

The project owner has stated that Splayd's IT department gave permission to use some of its website code and shared files for this project. Those original files have been moved under:

`reference/splayd-source/`

They are kept separate from the VELUSH homepage and are not loaded by the new preview.

Use the reference code only within the permission actually granted. Permission to reuse code does not automatically mean that Splayd's logo, product photos, product descriptions, social accounts, customer information, analytics identifiers, merchant settings or payment credentials may be reused. See [THIRD-PARTY-NOTICES.md](THIRD-PARTY-NOTICES.md).

Keep a copy of the written permission and confirm its scope before publishing adapted source code. Do not commit private correspondence, passwords or credentials.

## Appearance and theme preferences

The header includes an accessible day/night rocker switch. It starts with the visitor's saved theme, or follows the device colour preference on a first visit. A visitor's selection is stored locally in the browser and does not require an account or external service. The switch supports keyboard activation and keeps the layout usable on mobile.

## Motion and performance

The homepage uses CSS perspective transforms and small native JavaScript interactions rather than a heavy WebGL scene. Scroll reveals use IntersectionObserver, the banner parallax is throttled with requestAnimationFrame, and pointer tilt is enabled only for mouse-like devices. Reduced-motion preferences disable the effects. If the site grows into interactive 3D product configurators, evaluate a dedicated WebGL library separately and only after product assets are available.

## Development roadmap

1. **Confirm the brand** — finalize the VELUSH logo, colours, fonts, product photography and brand writing.
2. **Prepare the catalogue** — add verified products, product images, sizes, colour options, descriptions and prices.
3. **Choose the store platform** — decide whether the production store will use Shopify or a custom backend.
4. **Build the store pages** — create collection pages, product pages, search, cart, policies and customer support pages.
5. **Connect commerce safely** — configure inventory, orders, delivery and approved payment providers using VELUSH-owned accounts.
6. **Test before launch** — check mobile and desktop, accessibility, speed, SEO, checkout, payment results, order notifications and privacy.
7. **Launch** — connect the approved VELUSH domain only after the full purchase journey has passed testing.

See [docs/ROADMAP.md](docs/ROADMAP.md) and [docs/LAUNCH-CHECKLIST.md](docs/LAUNCH-CHECKLIST.md) for the next steps.

## Important

This is an active development project. The current GitHub Pages-compatible preview is not a complete e-commerce platform. Never add payment secrets, private API keys, service-role keys, passwords or customer data to this public repository.

---

**VELUSH — Premium Wear**


## Virtual fashion showroom

Open [showroom.html](showroom.html) or choose **Virtual showroom** from the homepage. The page includes a large featured editorial model, smaller selectable looks, previous/next controls, horizontal drag/swipe navigation, and a product-information panel with a VELUSH WhatsApp enquiry link.

The current showroom uses CSS perspective and layered shadows for a 3D-inspired presentation; it is not a true rotatable 3D garment/model viewer. Its model photographs are temporary editorial placeholders credited on the showroom page. Replace them with VELUSH-owned or properly licensed campaign photographs, and update the product data in `assets/js/showroom.js` before publishing real prices, sizes, fabric details or accepting orders.
