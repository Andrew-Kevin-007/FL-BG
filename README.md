# Blossom

Run `npm ci`, then `npm run dev`. Open the homepage, collection at `/shop/all`, customer account at `/account`, or owner workspace at `/admin`. The sample collection works without credentials. Its garments and prices are previews.

[Storefront research and section plan](docs/storefront-plan.md) · [Account, owner access and stock reminders](docs/accounts-and-inventory.md)

## Storefront and owner preview

The sample store uses 18 illustrated products and placeholder prices. In development, with no integration credentials configured, set `BLOSSOM_OWNER_PRACTICE=1` in `.env.local`, restart the dev server and open `/admin` to practise adding products, processing photos and changing stock. Practice changes are local to that page and disappear on reload. Production always requires owner authentication.

The [photo and inventory guide](docs/owner-guide.md) covers shooting, managing stock and the database upgrade. Replace the [campaign and catalogue samples](docs/preview-assets.md) with approved photography before launch.

## Public catalogue on Cloudflare

The [Blossom review site](https://blossom-storefront.afterlight-stellar.workers.dev) is public. The static build contains sample products, wishlist and cart review. It excludes accounts, the owner desk, customer forms and transaction endpoints. Keep client records out of the sample catalogue. Search indexing stays off.

See the [release guide](docs/storefront-release.md) for the deployment commands and launch checklist. The full merchant service needs the server deployment and integrations below.

## Homepage film

To use client footage, place the clip in `public/brand-film.mp4` and set `NEXT_PUBLIC_BLOSSOM_HOME_FILM=/brand-film.mp4` in `.env.local`. An optional still can be set with `NEXT_PUBLIC_BLOSSOM_HOME_POSTER=/brand-film.jpg` after placing it in `public`. Both settings also accept direct HTTPS media URLs. Restart the dev server or rebuild the deployment after changing them. The homepage uses `public/campaign/opening.webp` when no media is configured.

## Connect a merchant environment

1. Set `BLOSSOM_PUBLIC_URL` and `BLOSSOM_APP_ORIGIN` to the site's HTTPS origin. Use the public domain for production indexing. Preview deployments should omit the public origin or set the preview hosting environment. Rebuild after changing the origin or catalogue configuration.
2. Provision a PostgreSQL database and apply [the schema](docs/commerce/schema.sql) once using a migration role (an existing database instead takes [the 2026-12-05 migration](docs/commerce/migration-2026-12-05.sql): orders created before it have no contact hashes, and their delivery records stay readable). Existing installations also need [the product media migration](docs/commerce/migration-2026-12-30.sql) followed by [the owner migration](docs/commerce/migration-owner.sql) and [the fulfilment migration](docs/commerce/migration-fulfilment.sql). Check historical paid orders after upgrading, since they start in the processing queue. For the runtime login grant CONNECT on the database, USAGE on schema blossom_store, SELECT on its tables and views, INSERT and UPDATE on products, variants and orders, DELETE on variants, INSERT and DELETE on product_images, INSERT on audit and payment_events, and USAGE on its sequences. Use a dedicated runtime login without schema ownership or DDL privileges. Set its TLS connection string as `DATABASE_URL`. For a private CA set `BLOSSOM_DATABASE_CA`. A different database engine needs a replacement for the transactional adapter.
3. Connect identity, Redis and the verified owner as described in the account guide. Add approved catalogue pieces, prices and opening stock through the owner workspace. Configure verified seller and grievance details using the settings in `lib/customerCare.ts`.
4. For Indian online payment, set Razorpay test credentials `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and a separate random `RAZORPAY_WEBHOOK_SECRET` of at least 32 characters (a shorter one disables new payments and webhook processing). Register the HTTPS endpoint `/api/checkout/webhook` for payment_link.paid, payment_link.expired, payment_link.partially_paid and payment_link.cancelled. Use signed provider events to confirm payment. Configure `BLOSSOM_DELIVERY_KEY` as 32 random bytes in hex, `BLOSSOM_DELIVERY_FEE_PAISE` as an integer and `BLOSSOM_DELIVERY_PINCODES` as approved comma-separated PIN codes (* for nationwide coverage). Preserve the encryption key with encrypted backups so existing delivery records remain readable. Delivery records are stored with a key-version prefix (`v1.`) and bound to their order. Set `BLOSSOM_TRUSTED_IP_HEADER` in every environment, previews included: production refuses anonymous checkout, sign-in and mail requests without it (a single IP; for `x-forwarded-for` the first entry is used). An online order holds at most 5 of a size and 10 pieces, one contact can have one unpaid checkout at a time, and its payment link expires after 20 minutes, the shortest window Razorpay accepts with margin.
5. Set a separate random secret of at least 32 characters in `BLOSSOM_RECONCILE_SECRET`. Schedule authenticated POST requests to `/api/checkout/reconcile` every 2 minutes with the secret in the Bearer header. Each run checks up to 10 pending orders, so expired checkouts release their stock within minutes. Monitor failed runs and orders marked for review. Exercise payment, cancellation, delayed confirmation, delivery lookup and recovery in the merchant's test account before enabling live credentials. The checkout supports INR and delivery in India.
6. Other catalogue markets can enable display pricing via `BLOSSOM_MARKET_PRICE_BOOKS`, JSON keyed by US, GB, CA, SG or LK, then by product slug. Enter price and optional higher mrp in local major currency units for every published product in a market. An incomplete market book falls back to India.
7. Verify the public sitemap and published product pages on the production origin, then submit the sitemap to the owner's Search Console property.

## Mail and meetings

The footer uses Brevo double opt-in. Set `BREVO_API_KEY`, `BREVO_DOI_TEMPLATE_ID`, `BREVO_NEWSLETTER_LIST_ID`, and configure the shared Redis request limiter. The template needs a verified sender and confirmation link. Optional `BREVO_STOCK_LISTS` maps a slug and unavailable size to a separate list, such as `{"day-shirt:M":42}`. Send seasonal campaigns to confirmed newsletter subscribers and restock campaigns to the corresponding size list. Include unsubscribe links and honour suppressions.

For contact enquiries set `BREVO_SENDER_EMAIL` to a verified sender and `BLOSSOM_CARE_EMAIL` to the receiving mailbox. The partnership address is a fallback. Configure `BLOSSOM_PARTNERSHIP_EMAIL` and `BLOSSOM_CALENDLY_URL` to enable the direct partnership channels. Owner inventory reminders use the separate scheduler and recipients in the account guide.

## Before going live

Run `npm run check:launch` with Node 24 in the target environment. It checks production settings in the current process and optional `.env.local` and prints field names only. A local preview, test payment key or missing live settings should return a non-zero exit code. Keep real credentials in the deployment secret store.

The check makes no network requests. The same rules block new live Razorpay checkouts until the required settings pass. Test credentials can exercise checkout in staging. Leave practice and catalogue-only flags unset on the merchant server. Separately verify the database migrations, owner MFA, mail delivery, background jobs, signed test payments and order fulfilment. Confirm the client's prices, delivery terms and contact details before opening checkout.

## Verify

The [verification workflow](.github/workflows/verify.yml) runs on pull requests and pushes to `staging` and `master`. It checks both the server application and the public export with read-only repository permissions. Cloudflare publication stays manual. No merchant credentials are required for these tests.

Run `npm run lint`, `npm run build`, `npm run test:production`, `npm run test:commerce`, `npm run test:identity` and `npm run test:launch`. The production suite starts the built server on loopback with merchant services disabled. The commerce tests use an isolated PostgreSQL-compatible test instance. No suite sends email or charges a card.
