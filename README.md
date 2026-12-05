# Blossom

Run `npm ci`, then `npm run dev`. Open the homepage, collection at `/shop/all`, customer account at `/account`, or owner workspace at `/admin`. The sample collection works without credentials. Its garments and prices are previews.

[Storefront research and section plan](docs/storefront-plan.md) · [Account, owner access and stock reminders](docs/accounts-and-inventory.md)

## Connect a merchant environment

1. Set `BLOSSOM_PUBLIC_URL` and `BLOSSOM_APP_ORIGIN` to the site's HTTPS origin. Use the public domain for production indexing. Preview deployments should omit the public origin or set the preview hosting environment. Rebuild after changing the origin or catalogue configuration.
2. Provision a PostgreSQL database and apply [the schema](docs/commerce/schema.sql) once using a migration role. For the runtime login grant CONNECT on the database, USAGE on schema blossom_store, SELECT on its tables and views, INSERT and UPDATE on products, variants and orders, DELETE on variants, INSERT on audit and payment_events, and USAGE on its sequences. Use a dedicated runtime login without schema ownership or DDL privileges. Set its TLS connection string as `DATABASE_URL`. For a private CA set `BLOSSOM_DATABASE_CA`. A different database engine needs a replacement for the transactional adapter.
3. Connect identity, Redis and the verified owner as described in the account guide. Add approved catalogue pieces, prices and opening stock through the owner workspace. Configure verified seller and grievance details using the settings in `lib/customerCare.ts`.
4. For Indian online payment, set Razorpay test credentials `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET` and a separate `RAZORPAY_WEBHOOK_SECRET`. Register the HTTPS endpoint `/api/checkout/webhook` for payment_link.paid, payment_link.expired, payment_link.partially_paid and payment_link.cancelled. Use signed provider events to confirm payment. Configure `BLOSSOM_DELIVERY_KEY` as 32 random bytes in hex, `BLOSSOM_DELIVERY_FEE_PAISE` as an integer and `BLOSSOM_DELIVERY_PINCODES` as approved comma-separated PIN codes (* for nationwide coverage). Preserve the encryption key with encrypted backups so existing delivery records remain readable.
5. Set a separate random secret of at least 32 characters in `BLOSSOM_RECONCILE_SECRET`. Schedule authenticated POST requests to `/api/checkout/reconcile` every few minutes with the secret in the Bearer header. Monitor failed runs and orders marked for review. Exercise payment, cancellation, delayed confirmation, delivery lookup and recovery in the merchant's test account before enabling live credentials. The checkout supports INR and delivery in India.
6. Other catalogue markets can enable display pricing via `BLOSSOM_MARKET_PRICE_BOOKS`, JSON keyed by US, GB, CA, SG or LK, then by product slug. Enter price and optional higher mrp in local major currency units for every published product in a market. An incomplete market book falls back to India.
7. Verify the public sitemap and published product pages on the production origin, then submit the sitemap to the owner's Search Console property.

## Mail and meetings

The footer uses Brevo double opt-in. Set `BREVO_API_KEY`, `BREVO_DOI_TEMPLATE_ID`, `BREVO_NEWSLETTER_LIST_ID`, and configure the shared Redis request limiter. The template needs a verified sender and confirmation link. Optional `BREVO_STOCK_LISTS` maps a slug and unavailable size to a separate list, such as `{"day-shirt:M":42}`. Send seasonal campaigns to confirmed newsletter subscribers and restock campaigns to the corresponding size list. Include unsubscribe links and honour suppressions.

For contact enquiries set `BREVO_SENDER_EMAIL` to a verified sender and `BLOSSOM_CARE_EMAIL` to the receiving mailbox. The partnership address is a fallback. Configure `BLOSSOM_PARTNERSHIP_EMAIL` and `BLOSSOM_CALENDLY_URL` to enable the direct partnership channels. Owner inventory reminders use the separate scheduler and recipients in the account guide.

## Verify

Run `npm run lint`, `npm run build`, `npm run test:commerce` and, with Node 24, `node --experimental-transform-types --test tests/identity.test.mjs`. The commerce tests use an isolated PostgreSQL-compatible test instance. Neither suite sends email or charges a card.
