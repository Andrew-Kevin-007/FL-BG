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
| `app/page.tsx` | Home (hero carousel, shelves, banners) |
| `app/shop` | Collection page: filters, sort, 3-column grid |
| `app/product/[slug]` | Product detail |
| `app/about`, `app/help` | About, Customer care (FAQ, contact form, policies) |
| `components/shell`, `home`, `listing`, `product`, `help`, `ui` | Components by area |
| `lib/data` | **Placeholder products and FAQs. Replace these first.** |
| `lib/listing` | Filtering and sorting logic |
| `lib/behaviors` | Carousel, shelves, mega-menu, wishlist wiring |
| `styles/` | Global CSS: `scraped.css` (layout rules), `reconstructed.css`, `interactions.css`, `listing.css`, `utilities.css`, `fonts.css` |
| `public/fonts` | Inter with optical sizing (open source, SIL OFL): the "Brand Sans" family, closest open match to San Francisco |

## Before launch

- Typeface: change the two files in `styles/fonts.css` to switch the brand font everywhere.
- The contact form validates but does not send; connect `components/help/ContactForm.tsx`.
- Add to bag / favourites are front-end only.
