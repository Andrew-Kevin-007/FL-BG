# 01. Almada Label: homepage teardown

Subject: https://almadalabel.com/ (Shopify store, theme 115, English, INR prices on the IN market)
Method: WebFetch (text and structure), live Chrome inspection at 1536px viewport (computed styles, DOM sections, product page), read-only. Nothing was signed in, added to cart, subscribed or submitted.

## Coverage and gaps (read first)
- Done: homepage section order and heights, header and sticky behaviour, font files and families, computed type sizes, button and label colours, product card and PDP structure, PDP above-the-fold screenshot.
- NOT verified: the 390px phone view. The window resize call reported success, but the screenshot after it still rendered at the desktop width, so there is no phone evidence yet. Treat all mobile claims below as unverified.
- NOT verified: the collection page (`/collections/all` returned HTTP 429, retry after 60s), the brand story page (`/pages/our-story` returned 404; the real URL is still unknown), the mega-menu and search overlay contents beyond the WebFetch text pass, and a live hover capture on product cards.
- CSS: the stylesheets were listed (`base.min.css`, `global-blocks.css`, `component-product_card.css`, `component-drawer.css`, `cookie-banner.css`), but their contents were not fetched. Colour tokens below come from computed styles and the `:root` rule that was readable, not a full token dump.

## 1. Homepage, top to bottom

| # | Section | Measured | Purpose and layout |
|---|---|---|---|
| 1 | Announcement bar | 24px tall, white, 14px text | Shipping and returns notice. Text only, centred, full width. |
| 2 | Header (sticky, auto-hide) | 54px header var, 66px section | Shop, Explore, Journal left; ALMADA wordmark centred; Search, Wishlist, Cart right. Class `header--Sticky header--AutoHide`, computed `position: sticky`, background transparent at load. Hides on scroll-down, returns on scroll-up. |
| 3 | Full-width media, "Occasion Edit" | 1014px tall | Full-bleed 50/50 split: two portrait editorial photos, edge to edge. Caption bottom-left, white, serif italic 18px, plus underlined "Shop now" in 14px sans. No product cards. |
| 4 | Collection showcase, "New arrivals" | 1124px | Contained grid, two product images side by side, each about 628 x 838px (ratio 3:4) at 1536 wide. Heading and a "Journal" link sit beside it. Gutter about 120px each side at desktop. |
| 5 | Full-width media, "The Gift Edit" | 1142px | Same full-bleed split pattern as #3. The rhythm is: full-bleed image, contained product row, full-bleed image. |
| 6 | Empty heading_subheading block | 120px | Spacer or heading slot with no text in the DOM. |
| 7 | Mailing list signup | inside footer group | "Join our mailing list", email field, "Receive first access to new pieces, exclusive content and weekly..." |
| 8 | Footer | 655px | Two link columns ("The Brand", "Customer Care"), logo, copyright, country/currency selector. Black text on white, no fill. |

Where the story hooks in: there is no homepage narrative block. The story sits in the mega-menu (Explore: "Our Story", "Material & Care", "Our Production") and in the editorial image captions. Products reach the homepage only through the two collection-showcase rows, not through a product grid.

Navigation and overlays: mega-menu on Shop and Explore, with text columns (Ready to wear, Accessories, Autumn/Winter 26, Materials, Colors) and image tiles. Cart drawer, wishlist drawer, search overlay (suggested terms plus a tile grid), a size prompt and a back-in-stock email form all open as overlays, not pages.

## 2. Typography

Font files and families (from the page's preload links and computed styles):
- Body and UI: "Paragraph Primary Font", served as `untitled-sans-regular.woff2`. Used for nav, body, buttons, prices, product titles.
- Display: "Heading Font Italic", served as `Henry-Regular.woff2`. A serif italic. Used for slideshow captions, product H1, the "Search" and "Wishlist" headers, and mailing-list heading.
- Also registered: "Heading Font Secondary", "Button Font". Not separately measured.

Sizes, weights and spacing (computed):
- Body: 16px, line-height 20.8px (1.3), weight 400, black on white.
- Announcement and small UI text: 14px, line-height 18.2px (1.3).
- Slideshow caption and product H1: 18px, line-height 24px (1.33), serif italic, weight 400.
- Buttons: 12px (the "Shop" text link), 14px for the primary "Add to Cart" (40px tall).
- Letter-spacing: `normal` everywhere measured. No tracking on labels.
- Case: no `text-transform: uppercase` on nav, buttons or product names. Uppercase appears only in the wordmark ("ALMADA", wide-tracked in the logo artwork) and the footer headings.
- Weight: 400 only. Hierarchy comes from the face switch (sans to serif italic) and size, not from weight.

Line length: the editorial copy is set narrow beside the image, roughly 45 to 55 characters per line in the PDP description column.

Spacing rhythm: full-bleed media blocks are 1014 to 1142px tall, so the page is driven by large imagery. Contained rows get about 120px side margins at 1536. Vertical gaps between sections were not measured precisely.

## 3. Colour palette (computed and from `:root`)

| Role | Hex | Source |
|---|---|---|
| Background | #FFFFFF | body / `--body_color` |
| Text | #000000 | body colour |
| Announcement and nav text | #17140F | announcement colour |
| Primary button fill | #231F20 | `--btn_primary_on_light_bg` (Add to Cart) |
| Primary button text | #FDFCFB | `--btn_primary_on_light_txt` |
| Dark-surface button fill | #FDFCFB | `--btn_primary_on_dark_bg` |
| Dark-surface button text | #131619 | `--btn_primary_on_dark_txt` |
| Loader | #1E242A | `--loader_color` |
| Label: sold out, coming soon, on sale | #A6A6A5 | `--label_*` |
| Label: back in stock, low stock, custom, secondary button | #88847C | `--label_*`, secondary button text |
| Alert success | #2FA34E | `--alert_success` |
| Alert error | #DC0428 | `--alert_error` |

The palette is near-monochrome. Colour comes only from the photography. Stock labels use warm greys, not red or green, except for form alerts.

## 4. Voice

Tone: calm, declarative, editorial. Short sentences, no exclamations, no discount language. Product copy is factual about construction and fit, and tells you how to fit it ("size down for a more fitted silhouette"). Shipping is stated as a fact, not a promise.

Quoted examples (each under 10 words):
1. "A modern take on a seasonless wardrobe" (homepage title)
2. "Worldwide shipping - duties included."
3. "Occasion Edit" (collection tile name, serif italic)
4. "Shop now" (text link under captions)
5. "Join our mailing list"

Product names are two-part with a fabric or detail word: "Mara Doublé Coat, tan", "Cleo Satin Jacket". Collection names are one or two words ("Occasion Edit", "The Gift Edit", "New arrivals"). CTAs are plain verbs with no urgency: "Shop now", "Add to Cart", "Notify me".

## 5. Collection and product page

Product card (from the homepage row): `product-card--medium product-card--ratio-portrait`, image ratio 3:4, title 14px sans, price in INR with a space thousands separator (for example "103 400 ₹"), colour swatches (up to 12 dots) on the card. Prices and sizes are shown without a "from" label.

Product page (`/products/mara-coat-tan`, desktop 1536 x 748 above the fold):
- Layout: image column left (about 586 x 781px, ratio 0.75), info column right. Everything above is visible in the first viewport: breadcrumb (Ready to wear > Outerwear > Coats), H1 in serif italic 18px, price 14px, wishlist bookmark icon top-right, colour swatches with the selected name ("Tan"), size row (XXS to XL, selected size underlined), "Size guide" as a right-aligned button, stock label "Low stock", full-width "Add to Cart" (464 x 40px, #231F20 fill, square corners).
- Gallery: multiple `main-product__image` frames, stacked at 0.75 ratio. Model shots, no thumbnail strip visible in the first viewport.
- Description: two short paragraphs under the price block, then a list of text rows, not heavy accordions: "Material & Origin", "Care Instructions", "Size & Fit", "Shipping & Returns". No `<details>` elements were found, so these are row disclosures or links (not verified which).
- Fit note: model height and size worn stated in the description ("Model is 178 cm/5'10" and is wearing a size S").
- Cross-sell: "Style with" block below the details.

Add-to-bag behaviour: the button reads "Add to Cart" (not "Add to bag"). Clicking it was not tested (read-only mandate). Expect a cart drawer, not a page change.

## 6. Micro-interactions (what the CSS shows)

- Product card image swap: the second image sits absolutely over the first (`position: absolute; inset: 0; object-fit: cover; object-position: center top`) at `opacity: 0`, with `transition: opacity 0.35s`. On hover it fades in. Slider cards (`[data-slider]`) instead slide the image in with `transform` over `0.35s`, with a drag variable and no transition while dragging.
- Carousel arrows on cards are `display: none` until hover; they are centred vertically, 18px square.
- Card media background: `var(--background_color_2)` while the image loads, then fades (`opacity 0.15s ease-out`).
- Links: no animated underline. Footer links use `text-decoration: none`. The underline under "Shop now" is the browser default or a border, not verified.
- Header: sticky with auto-hide, the only measured motion at the chrome level.
- Cursor: default arrow observed; no custom cursor found.
- Loading: a loader colour token (#1E242A) exists; loading state not captured.

## Take for Blossom

1. Full-bleed 50/50 editorial splits between product rows. Two images, edge to edge, one caption each. Use this for Blossom's school and workwear campaigns, not the shirts grid alone.
2. Put products on the homepage as two contained 3:4 rows with no grid of text. Let the photo carry the price and the title.
3. Use two type faces with a clear role split: a sans for UI and a serif italic only for captions, collection names and the product H1. Keep weight at 400 and let size and face do the hierarchy.
4. Keep the palette monochrome: #231F20 primary button, #FDFCFB text, warm grey (#88847C) for stock labels. Colour belongs to the photos, not the UI. Blossom's own accent should live only in the product imagery.
5. Sentence case everywhere, no uppercase labels, no tracking. Almada's own pages prove that a premium store can skip the all-caps shouting.
6. Copy as plain facts, short sentences, zero discount language. Tell the customer the fit ("size down", "model is 178 cm and wears S") in the description. For a school-uniform line, size and fit notes matter more than adjectives.
7. Show the price in local currency on the card and in the PDP header (INR for India). Set the price in the sans at 14px, no "from", no strike-through.
8. Make the PDP's first viewport complete: image left at 3:4, breadcrumb, serif H1, price, colour swatches, size row with "Size guide" beside it, and a full-width square Add to Cart button, all without scrolling.
9. Use text rows for product details (Material, Care, Size and Fit, Shipping and Returns) instead of heavy accordions, so the buyer can scan without clicks.
10. Make the header sticky with auto-hide on scroll-down, transparent over the hero only where the hero is a full-bleed image. Keep the announcement bar thin (about 24px) and text-only.

Not copied and not to copy: Almada's exact copy, their images and their product names. The principles above are the transferable part. Mobile behaviour is still unchecked and must be verified before the mobile half of the rebuild is specified.
