# 02 - Elite homepages: what the six sites actually do

Research date: 2026-12-05. Method: WebFetch on each homepage, WebSearch for critiques and typefaces. Read-only; nothing signed in, subscribed or submitted.

## Read this first: evidence quality

- **Read from markup, not from rendered pages.** WebFetch returned extracted text and link markup. No CSS came back for any site, so typefaces, tracking, sizes, spacing and colour are **not confirmed** for any of the six. Where the summariser inferred them (from filenames or aliases) the text says "inferred".
- **Jacquemus: not read.** Homepage fetch returned HTTP 403 twice. Only third-party extractions were found (see below).
- **Loro Piana: not read.** Fetch timed out twice. No homepage content.
- **Result-to-site mapping.** Results came back unlabelled. They were mapped to sites by content (brand names, product names, shipping and campaign copy). Treat the per-site sections as reliable for section order and copy, less so for exact labels.
- **Critiques are thin.** Searches returned template marketplaces, agency case studies and third-party style extractions. No Awwwards or Siteinspire critique of any of the six was found. Typewolf had no write-up on these sites (its page on The Werk lists fonts for a different brand).

## Per site

### Toteme (toteme.com) - read from markup
- **Section order:** header with mega-menu (Women, Men, About), search, account, cart; a six-tile collection grid; a men's collection banner; footer with newsletter sign-up. Overlays (search, currency, cart drawer, preorder modal) are hidden.
- **Job of sections:** the grid is wayfinding into collections, not products. There is no story block.
- **Hero:** no hero block in the markup. Filenames suggest 4:5 and 9:16 crops (inferred). Overlay unknown.
- **Products on home:** none. Collection tiles only: image plus title, portrait ratio (inferred). No prices.
- **Brand story:** not on the homepage; it lives under "Our Story" in the menu.
- **Navigation:** labelled mega-menus per gender.
- **Typography:** unknown. Aggregators list a sans called "Toteme Sans" (Atelje Altmann, 2023) but also Monument Grotesk for the same site. Conflicting, so unconfirmed.
- **Voice:** titles in title case ("Pre Spring 27", "Padded Leather"). Quote: "Men's Collection". Quote: "Pre Spring 27".

### The Row (therow.com) - read from markup
- **Section order:** announcement (holiday delivery), mega-menu header, one campaign hero image, a row of five category links, newsletter sign-up, footer, locale selectors.
- **Hero:** single image, Winter 2026 campaign, linked to new arrivals. Full-bleed or overlay not determinable. No headline text inside the hero.
- **Products on home:** none visible.
- **Brand story:** only an "About the Brand" footer link.
- **Navigation:** top-level menu (Women, Men, Handbags, Sale, Home, Collections, Special Projects, Galerie) with multi-level dropdowns. Slide-out bag.
- **Typography:** unknown (no CSS). Menu labels title case; newsletter line sentence case.
- **Voice:** utilitarian. Quotes: "Winter 2026 - New Arrivals", "Shop now", "Subscribe to our Newsletter".

### Khaite (khaite.com) - read from markup
- **Section order:** announcement bar (shipping, carousel control), header with mega-menus, a campaign tile block (two "Discover" tiles, and Gift Guide and Resort 2027 as 16:9 and 9:16 pairs), newsletter, footer.
- **Hero:** image-led campaign block; no hero headline text in the markup. Likely a carousel (inferred).
- **Products on home:** none. Product images appear only in the Leather Goods mega-menu: five bags plus Lotus, name only, no price.
- **Brand story:** framed by the title "Womenswear and Leather Goods". No story copy.
- **Navigation:** category mega-menus with image tiles; mobile menu duplicates it (inferred).
- **Typography:** one aggregator lists Courier, Fakt and ITC Galliard. Not confirmed from CSS; treat as unverified.
- **Voice:** restrained, promotional. Quotes: "Complimentary shipping on all orders worldwide.", "Explore the latest arrivals.", "Sign up for KHAITE updates".

### Lemaire (lemaire.fr) - read from markup
- **Section order:** header with mega-menu (Objects, Gifts, Shows, Projects, Stores), announcement, full-width hero, three category tiles (Jackets, Dresses, Jewellery), feature story (Care Bag), product grid of three, collaboration feature (Topor and Lemaire, Seoul), store locator, footer.
- **Hero:** full-width campaign image with separate desktop and mobile crops. Headline is a single word, "AFTER HOURS", plus one short line. No video. Overlay unclear.
- **Products on home:** three Care Bags in a grid, shown twice in markup (responsive duplicate). Each: uppercase name, price in euros, unit-price line. Grid columns and ratio not visible.
- **Brand story:** carried by the campaign and a short feature paragraph with "SEE MORE". Best story hook of the six in the markup, though still brief.
- **Navigation:** horizontal mega-menus with thumbnails and "see all".
- **Typography:** headings and CTAs uppercase (observed). Typeface and tracking not visible.
- **Whitespace:** generous between full-width blocks, denser product grid (inferred).
- **Voice:** minimal. Quotes: "AFTER HOURS", "Ease and individuality in evening dressing", "SEE MORE".

### Jacquemus (jacquemus.com) - NOT read
- Homepage fetch 403 (twice). Third-party extraction (shadcn.io design file, built from a maintenance page, so unreliable): black text on white, Futura PTT with wide tracking, 0px radius, 1px black rules. Awwwards SOTD page lists scores (design 7.48, usability 7.44) with no written critique.
- Wordmark described as bold, wide, poster-like (brand guideline article, third-party).

### Loro Piana (loropiana.com) - NOT read
- Homepage fetch timed out. US pages show a standard category menu and a "Most searched" section. A prior redesign (UNIT9, Flash era) is out of date. The site's own accessibility statement says partial WCAG 2.1 AA conformance. Nothing else usable.

## Elite homepage grammar (synthesis)

The "12 principles" below are a synthesis of the five sites read plus the general critique material. Where a principle rests on one site or on a template source, it is marked (inferred).

1. Campaign first. The top of the page is a season or campaign, not a product grid (Row, Lemaire, Khaite).
2. One hero image, one line. Headlines are one to three words (AFTER HOURS) or a season label (Winter 2026 - New Arrivals).
3. Images carry the brand. Copy is minimal and does not explain the product.
4. Collections, not products, on the home page. Tiles lead to categories or looks (Toteme, Khaite).
5. Products on home are few (about three) and name-only or name-plus-price (Lemaire, Khaite's mega-menu).
6. Portrait or near-portrait crops for product and tile imagery (Toteme, Lemaire; ratio inferred).
7. Mobile gets its own crop of the hero (Lemaire: separate desktop and mobile images).
8. Navigation is categorical mega-menus with thumbnails, not a plain list (all five read).
9. Utility sits in the header: search, account, bag, locale. Locale and shipping live in an announcement bar or footer.
10. Story is a short feature block or a link to "Our Story" / "About the Brand", not a long essay on the homepage (Lemaire, Toteme, Row).
11. Newsletter is a plain footer or near-footer block, never a pop-up on the home page (Khaite, Row).
12. Copy is utilitarian for CTAs ("Shop now", "Discover", "See more") and uppercase or title case for labels (inferred from observed labels).

**Never do (five):**
1. No product-grid wall above the fold.
2. No prices or sale badges in the hero.
3. No long marketing paragraphs on the home page.
4. No stacked promotional pop-ups (none visible in any read site; overlays are hidden until triggered).
5. No ornament-heavy colour or decorative fonts in the nav or CTAs (observed as neutral in all read sites; colour is inferred).

**Typical section sequence (from the read sites):**
1. Announcement bar (shipping or deadline), dismissible or carousel
2. Header with mega-menu, utility icons
3. Full-width campaign hero (image, one headline, one CTA)
4. Category or collection tiles (3 to 6)
5. Feature story block (one paragraph, one link)
6. Small product grid (about 3, name and price)
7. Collaboration, editorial or store block (optional)
8. Newsletter
9. Footer with service, legal, locale

## Implications for Blossom (inferred, for the rebuild brief)

- Blossom spans shirts, sportswear, workwear and school uniforms. The elite pattern is campaign-led; the rebuild should not show a uniform grid up front. A campaign hero plus four or five category tiles (Shirts, Sportswear, Workwear, School) fits the grammar.
- Brand-first copy and a single short story block matches the sites, and the uncle-brand brief (brand-first copy) agrees.
- Price on the home product block is a judgment call. Lemaire shows it; Toteme does not. Test both.

## Unverified and to do

- Get real CSS or Typewolf entries for Toteme, The Row, Khaite and Lemaire before naming typefaces in the brief.
- Read Jacquemus and Loro Piana in a browser pane if Kevin allows it, since WebFetch was blocked or timed out. Not done here (read-only, WebFetch and WebSearch only).
- No Awwwards or Siteinspire critique of these six was found. Search those sites directly for a fuller critique.
