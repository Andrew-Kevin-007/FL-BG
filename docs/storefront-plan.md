# Blossom storefront and commerce plan

## What the reference stores do

| Store | Observed on the public site | Decision for Blossom |
| --- | --- | --- |
| Almada Label | The collection keeps the name, price, available sizes and filters close to the image. Its jacket page puts the size guide next to the size choice and moves detailed care and shipping information below the buying controls. | Keep the main navigation quiet. Let someone select a specific garment from the grid, with the same size and colour choices on its detail page. Give touch and keyboard users access to every control. [Collection](https://almadalabel.com/collections/all-products) · [Jacket](https://almadalabel.com/products/cleo-satin-jacket-black) |
| Ralph Lauren | The polo collection groups filter and sort controls, offers quick shopping and saving, and communicates colour choices at card level. Ralph Lauren reported $8.1 billion in company revenue in fiscal 2026. Its public results do not isolate the effect of any one interface choice. | Use shareable filters, a compact grid, explicit save state and a direct route back to a selection. Reserve sales language for actual catalogue prices. [Polo collection](https://www.ralphlauren.com/men-clothing-polo-shirts) · [Company results](https://corporate.ralphlauren.com/pr_260521_Q4FY26_EarningsResults.html) |
| Hermès | The shirt page places the garment name, size guide and purchase action before longer notes on fit, care, delivery and returns. The list distinguishes pieces available soon. | Give the purchase decision a single column. State unavailable combinations plainly. Use a short fit note and actual policy links until garment-specific measurements and care labels arrive. [Shirt](https://www.hermes.com/us/en/product/masculine-shirt-H6H0647DVND/) · [Collection](https://www.hermes.com/us/en/category/men/ready-wear/shirts/) · [Published financial figures](https://finance.hermes.com/en/key-figures/) |

Almada is the independent boutique reference. Published group figures establish the scale of the other houses. None of these sources exposes comparable online conversion rates or a ranking of the highest-grossing websites.

## The page, section by section

| Location | Visitor’s question | Editorial and interaction decisions |
| --- | --- | --- |
| Global navigation | Where do I go? | Preserve the centred calligraphic wordmark and its Our Story destination. Shop leads to the collection. Explore includes the homepage, account and partnerships. Search and cart open in place. The menu exposes these paths on small screens. Escape returns focus to the opener. |
| Homepage opening | What does Blossom make? | “Made to be worn.” A shirt worn two ways across the week supplies a concrete image. Set the headline and introduction on a quiet paper-coloured spread with one primary shopping link. |
| Homepage wardrobe | What can I try first? | Lead with four pieces drawn from the current catalogue. Display category links, price, quick shop and save. Label samples. Use the same card as the full collection so each control behaves the same way. |
| Our Story invitation | Who made these clothes? | Use the curve of a sleeve and the fitting behind it to invite a closer look. Keep the founding year, location and founder’s history on Our Story. |
| Partnerships invitation | Can Blossom dress my team? | Follow a team onto the field and a shift through handover. Take the buyer directly to capabilities, sampling, institutional experience and the enquiry channels. |
| Journal invitation | What is worth reading? | Link directly to judging fit and testing a sample in motion. Keep the article titles prominent enough to choose one without opening the Journal index. Publish reviews only with approved attribution. |
| Footer | Can I hear from the brand or find help? | Small type, distinct columns, purpose-specific email consent, locale, account, care and policies. Show confirmation only after the email provider accepts a request. |
| Collection | Does this meet my needs? | Short opening, result count, filter, sort and grid density. Preserve active choices in the URL. Show removable filters and a way back from zero results. On phones, use a filter dialog with an explicit apply action. |
| Product card | Which one is it, and what are my options? | Give the whole garment link a clear name. Keep title and price visible, with separate save and quick-shop controls. Give the photo reservation a consistent crop until the client supplies photography. |
| Product detail | Will it fit? Can I buy it? | Place a quiet image surface beside the buying column. Keep the product name, price, colour, size, availability and add action together. On mobile keep the decision within reach. Use the selected colour’s stock for each size. Link to fit advice, delivery and returns. |
| Related pieces | What else is in this family? | Use the product’s category and omit the current garment. There is no claim of a personal recommendation or bestseller. |
| Search and wishlist | Can I find this piece again? | Search the active catalogue by name, garment family and colour. Return direct results and a full collection view. Keep saved pieces on the visitor’s device and let the visitor remove archived pieces. |
| Cart and checkout | What am I buying and how much will I pay? | Keep size, colour, quantity and current subtotal visible. Recheck prices, eligibility and stock on the server. Show a final quote. Collect payment on the provider’s hosted page. Confirm funds from a verified provider event. |
| Account | How do I return privately? | Optional email-code sign-in. Give each person their own profile record under a verified identity. Keep contact and marketing consent independent. |
| Owner area | Which products need attention today? | Restrict the workspace to the configured owner with a verified second factor. Expose stock by variant, thresholds, active status, price and sale window. Keep precise quantities private. |
| Contact and customer care | Can someone help me? | Publish verified contact channels, an enquiry form when the mailbox is configured, and the calendar when supplied. Keep consent, price, delivery and legal text literal. |

## Implementation and measurement

1. Use one active catalogue for the homepage, listing, search, wishlists, cart reconciliation and product pages. Serve clearly identified preview styles when no database is configured. Keep preview items out of the public product sitemap and payment flow.
2. Preserve URLs for shared filters and saved product IDs. Use semantic links for navigation, buttons for actions, visible keyboard focus and reduced-motion support. At narrow widths, stack copy and controls and keep their reading order.
3. Use a transactional storage adapter for stock and prices, a verified identity service for profiles, and distributed request limits. Keep secrets server-side. A signed-in shopper has no owner privileges. Keep provider credentials and the owner identity independently configurable.
4. Use a verified HTTPS origin for canonical URLs and sitemaps. Give each published piece a unique title and a description based on its own record. Never publish sample reviews, quantities or offers as product evidence. [Google’s product guidance](https://developers.google.com/search/docs/appearance/structured-data/product)
5. Review garment names, measurements, images, delivery coverage, pricing and public seller details before release. Exercise payment success, abandonment, repeated notifications, stock contention and provider downtime in a merchant test account.
6. After a real domain and search account are connected, submit the sitemap in Search Console. Observe indexing, product impressions, eligible rich results and mobile field performance. Evaluate discovery using collection-to-product visits, unsuccessful searches, additions to cart and checkout completion, with appropriate consent before adding analytics. Use actual sales history before introducing a bestseller shelf.
