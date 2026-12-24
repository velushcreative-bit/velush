# VELUSH — Design and image reference pack

This reference pack uses the public [`ProttoyNishan11/velush-demo`](https://github.com/ProttoyNishan11/velush-demo) project as a source of product-image examples and storefront interaction ideas. It is intended to help the VELUSH team choose a consistent visual direction before adding approved assets to the live catalogue.

> **Important:** The images in `assets/images/reference-products/` are copied as visual samples only. They are not connected to the storefront, and must not be treated as confirmed current products, colours, finishes, stock or product specifications. The VELUSH owner should verify the source, rights and product accuracy before any sample is moved into the live catalogue.

## 1. Recommended visual direction

**Quiet premium everyday wear:** editorial photography, clear product presentation, restrained typography and warm neutral surfaces.

- Keep the existing charcoal, warm off-white and stone palette. Use the actual product colours (navy, khaki, maroon and cream) as accents rather than adding many unrelated brand colours.
- Pair a clean sans-serif for navigation, controls and product details with a restrained serif for large editorial headings.
- Use generous spacing and strong image consistency. Avoid turning the homepage into a collage of unrelated banners.
- Preserve the current light/dark switch and the lightweight 3D scroll effects. They are part of the existing VELUSH experience.

## 2. Product-photo samples from the demo repository

These six examples are from the demo repository. They are useful for discussing product framing and category consistency, but should be checked against the actual garments before publication.

### T-shirts

![Khaki T-shirt detail](../assets/images/reference-products/khaki-tshirt-detail.jpeg)

*Khaki T-shirt — close-up detail. This works better as a secondary gallery image than as the only product-card photo.*

![Navy T-shirt](../assets/images/reference-products/navy-tshirt-folded.jpeg)

*Navy T-shirt — folded product view with the front silhouette visible.*

![Maroon T-shirt](../assets/images/reference-products/maroon-tshirt-folded.jpeg)

*Maroon T-shirt — folded product view. Keep the lighting and crop consistent with the other colour options.*

### Polo T-shirts

![Check ribbed polo](../assets/images/reference-products/check-ribbed-polo-front.jpeg)

*Check ribbed polo — front product view.*

![Navy ribbed polo](../assets/images/reference-products/navy-ribbed-polo-hanger.jpeg)

*Navy ribbed polo — hanger presentation. This gives a clearer view of the garment shape.*

![White ribbed polo](../assets/images/reference-products/white-ribbed-polo-front.jpeg)

*White ribbed polo — front product view.*

### What to improve before these become production photos

For each real SKU, aim for a repeatable gallery:

1. A clean front view that clearly identifies the garment.
2. A back view.
3. An on-model fit photograph showing length and silhouette.
4. A close-up of fabric, stitching, collar, cuffs or other distinctive details.
5. A label or finishing detail where it helps the customer.

Use the same image ratio, lighting, background and crop for products in the same category. A practical starting point is a 4:5 product image. Do not retouch or recolour the garment in a way that misrepresents the real product.

**Excluded from this sample pack:** the demo's `one-piece-tshirt` image includes third-party character artwork. Do not publish it in the VELUSH catalogue without the necessary rights for that artwork.

## 3. Homepage hero: replace the artwork, not the HTML

The current `assets/images/velush-home-banner.webp` contains its own headline, supporting copy and “Shop Collection” button. The current `index.html` also renders a separate headline and “Explore the collection” button over the image. Those competing message layers make the hero feel busy.

Recommended approach:

- Use a clean campaign photograph with **no text or buttons embedded in the image**.
- Keep the headline, description and CTA as real HTML so they remain sharp, selectable, accessible and easy to translate or change.
- Make a wide desktop composition with the models or garment display on the right and quiet negative space on the left for the HTML copy.
- Prepare a separate portrait crop for mobile rather than shrinking the desktop composition until the clothing and message are too small.
- Photograph the real garments the store will sell. Treat generated or stock imagery as concept art unless the displayed clothing matches the products actually available.

### Suggested campaign photography brief

A premium everyday-wear editorial in a simple architectural studio: actual VELUSH T-shirts and polos in cream, black, navy and muted earth tones; soft directional daylight; natural fabric texture; understated styling; uncluttered concrete or warm-stone background; no baked-in copy, logo, badges or UI. Compose a wide frame with usable negative space for page text, then capture a separate vertical mobile frame.

## 4. Storefront references worth studying

These are **design references only**. Use them to study layout, lighting, image rhythm and product presentation. Do not copy their campaign images, brand marks, written copy or product assets.

- [6PM](https://www.6pmseason.com/) — restrained neutral styling and simple studio campaign photography.
- [Entire Studios — Uniform](https://www.entirestudios.com/uniform) — tonal product styling and a clean editorial presentation.
- [Loma Lab](https://lomalab.store/en-uk) — cohesive colour groupings and collection-led imagery.

For practical guidance, see [Shopify's hero-image guidance](https://www.shopify.com/blog/16480796-how-to-create-beautiful-and-persuasive-hero-images-for-your-online-store). It recommends clear, high-quality product-relevant imagery, readable HTML messaging, mobile-first layout and accessible image descriptions.

## 5. What to reuse from `velush-demo`

The demo contains useful interaction patterns:

| Demo reference | Useful idea for VELUSH |
|---|---|
| `js/catalog.js` and `js/data.js` | A small, understandable product catalogue and a clear loading state |
| `js/product-page.js` | Image thumbnails, size selection, quantity controls, stock feedback and delivery information |
| `js/cart-page.js` | Simple cart line items, quantity editing and order summary |
| `js/checkout.js` | A clear checkout summary and delivery-fee calculation |
| `css/styles.css` | Warm neutral product surfaces, rounded sample cards and responsive grid examples |

### Do not copy the demo's database or JavaScript wholesale

The two repositories use different data models:

- The demo stores category, colour, sizes and stock directly on a product, and uses its own global JavaScript helpers.
- This repository uses `categories`, `products`, `product_variants`, browser modules and the `product-images` Supabase Storage bucket.

That difference means copying the demo's SQL, `catalog.js`, `data.js` or checkout code directly would create conflicting assumptions. Keep this repository's current Supabase schema, admin upload flow and COD checkout. Translate useful interface patterns instead.

The demo's seed values (including its sample prices, M/L sizes and stock counts) are not approval to publish those values in the friend's catalogue. Add only owner-confirmed product information.

## 6. Image sourcing and rights checklist

Before an image is published:

- Confirm who created or supplied it and whether VELUSH has permission to use it on the website and in marketing.
- Confirm that any visible people, artwork, logos, fonts and third-party graphics are cleared for the intended use.
- Confirm that the garment, colour and details match the product actually being sold.
- Keep a simple asset record: filename, product/SKU, creator or source, permission/license, date and approved use.
- Do not use another fashion brand's campaign photograph as a VELUSH asset.

Free stock libraries can help with moodboards or general background imagery, but they do not replace accurate product photography. Read the current terms before use: [Unsplash License](https://unsplash.com/license) and [Pexels License](https://www.pexels.com/license/). In particular, do not imply that a person pictured endorses VELUSH.

## 7. Implementation notes for the current repository

- The six copied samples live in `assets/images/reference-products/` and are not referenced by the storefront JavaScript.
- The current catalogue expects product image URLs from the configured Supabase data. For an approved product, upload its chosen image through the VELUSH admin interface and set the resulting product image URL.
- Keep product-card crops consistent, but let the product detail page show uncropped or carefully contained views where the garment shape matters.
- Use lazy loading for images below the fold. Prioritise the actual hero image and test both desktop and mobile crops.
- Add descriptive alt text for product images. If an image is purely decorative, use an empty alt text instead of repeating nearby copy.

---

**Status:** Visual planning material only. Product accuracy, image rights and final campaign photography still require VELUSH owner approval.
