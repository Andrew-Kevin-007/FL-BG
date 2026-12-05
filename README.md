# Brand template (Next.js)

A layout-only storefront template: shared header and announcement bar, home, collection, product, About and Customer care. All photos are one gray placeholder and all copy is placeholder text.

```bash
npm install
npm run dev      # http://localhost:3000
npm run build
```

## Structure

| Path | What |
| --- | --- |
| `app/layout.tsx` | Shared shell: header, announcement bar, footer, behaviours |
| `app/(site)/page.tsx` | Blossom landing page |
| `app/shop` | Collection page: filters, sort, 3-column grid |
| `app/product/[slug]` | Product detail |
| `app/(site)/our-story`, `app/(site)/shop/help` | Our Story and customer care (FAQ and policies) |
| `components/shell`, `home`, `listing`, `product`, `help`, `ui` | Components by area |
| `lib/data` | **Placeholder products and FAQs. Replace these first.** |
| `lib/listing` | Filtering and sorting logic |
| `lib/behaviors` | Carousel, shelves, mega-menu, wishlist wiring |
| `styles/` | Global CSS: `scraped.css` (layout rules), `reconstructed.css`, `interactions.css`, `listing.css`, `utilities.css`, `fonts.css` |
| `public/fonts` | Inter with optical sizing (open source, SIL OFL): the "Brand Sans" family, closest open match to San Francisco |

## Before launch

- Typeface: change the two files in `styles/fonts.css` to switch the brand font everywhere.
- The help hub and three policies live under `/shop/help`. Configure the verified public seller name, principal and branch addresses, care email and phone, and named grievance officer, designation, email and phone using the `BLOSSOM_*` settings in `lib/customerCare.ts`. The owner must confirm delivery coverage, charges, return postage and any voluntary exchange terms before accepting online orders. The help hub uses the verified contacts directly.
- Add to bag / favourites are front-end only.

## Product emails and restocks

The footer and product alerts use Brevo double opt-in without customer accounts. Configure the following server-side settings before building or deploying. Use separate Brevo lists for each consent purpose.

| Setting | Value |
| --- | --- |
| `BLOSSOM_PUBLIC_URL` | The site's public HTTPS origin for confirmation redirects |
| `BREVO_API_KEY` | Server-only key with access to the contacts API |
| `BREVO_DOI_TEMPLATE_ID` | Active double opt-in template with a verified sender and Brevo's confirmation link |
| `BREVO_NEWSLETTER_LIST_ID` | List for seasonal news and new products |
| `BREVO_STOCK_LISTS` | JSON map from product slug and unavailable size to a distinct numeric list ID, for example `{"product-01:XS":42}` |

When a size returns, update availability in the catalogue and send a restock campaign to that size's confirmed list in Brevo. Seasonal campaigns use only the newsletter list. Include the provider's unsubscribe link in every campaign and retain its suppression settings. Stock levels in this catalogue are maintained manually. Configure the provider's retention rules and confirm delivery, consent and unsubscribe with an address you own before inviting customers. [Brevo confirmation API](https://developers.brevo.com/reference/create-doi-contact)

## Partnership enquiries and catalogue markets

Set `BLOSSOM_CALENDLY_URL` to the public Calendly event URL and `BLOSSOM_PARTNERSHIP_EMAIL` to the public email address for partnership enquiries. The Partnerships page activates each channel independently after configuration.

India (INR) is the default catalogue. The US (USD), UK (GBP), Canada (CAD), Sri Lanka (LKR) and Singapore (SGD) can each activate by supplying a complete price book in `BLOSSOM_MARKET_PRICE_BOOKS`. The value is JSON keyed by country code, then product slug. Every catalogue product needs a positive `price` in the currency shown, with an optional higher `mrp`. For example, `{"US":{"product-01":{"price":49.95,"mrp":59.95}}}` illustrates one entry. The US book would require entries for every other active product before it can be shown.

The storefront uses Vercel or Cloudflare's country header when available and falls back to the browser's regional language preference. Unknown countries or incomplete price books use the India catalogue. Regional English labels and currency formatting are available. Additional site languages require translated content. The market setting is for catalogue display and does not set a shipping destination or enable checkout.
