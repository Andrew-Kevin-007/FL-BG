# E-commerce backend, checkout and owner dashboard: design

Status: **planned and documented only. Nothing in this document has been built.** Date: 2026-11-26. Building starts only when the owner asks for it; the open questions at the end need his answers first.

## What exists today (the site as delivered)

A working, layout-only storefront in this directory (Next.js 16, TypeScript), run with `npm run dev`:

- Pages: home (hero carousel, product shelves, banners), shop (filters, sort, 3-column grid), product detail, About, Customer care (FAQ, contact form, policies).
- Shared header with mega-menu, announcement bar and footer; client-side navigation.
- Placeholder data only (`lib/data/products.ts`, `lib/data/help.ts`); all images are one gray placeholder.
- Typeface: Inter with optical sizing, served locally (`public/fonts`), open source (SIL OFL).
- Front-end only: Add to bag, favourites and the contact form do not store or send anything. No database, accounts, payments or server logic yet.
- All scraped Nike/Nykaa material has been removed from the project and archived outside it.

Everything below is the agreed plan for the next stage.

## Intent and why

The storefront (home, shop, product, About, Customer care) exists as a layout-only template with placeholder data. The owner will use it to sell real products online. This design turns it into a working shop: real products and stock the owner manages himself, a fast checkout, accepting Cash on Delivery (COD) and online payments through Razorpay, and enough protection that the payment flow never double-charges, loses a paid order, or leaks customer data.

It is a one-time build. The owner cannot ask a developer for routine changes, so everything he needs day to day must be possible from his own dashboard, and the infrastructure must be managed (no servers to patch).

## Goals

1. Owner dashboard: login with password plus mandatory 2FA; create/edit products, prices, images, variants (size/colour) and stock; process orders; changes appear on the live site within seconds.
2. Fast checkout: cart, then address (saved default, or auto-filled from the device's live location), contact details, gift options, payment method, place order.
3. Payments: COD at launch; Razorpay (UPI apps, UPI QR, net banking, cards, wallets) behind the same order flow. Card details never touch our servers.
4. Stock correctness: two buyers racing for the last unit can never both succeed.
5. Customer data protected: access control on every table, field-level encryption of phone and address, hashed passwords, recorded consent.
6. Abuse resistant: per-route rate limiting, bot check at signup and checkout, lockout on repeated login failures.
7. Degrades safely when a dependency (database, Razorpay, cache) is slow or down.

## Non-goals

- SMS or OTP verification (owner decision: collect the phone number, do not verify by SMS).
- Storing, processing or seeing card numbers (Razorpay hosted checkout only).
- Native apps, multi-vendor marketplace, shipping-carrier integrations, returns portal (later).
- Guaranteeing "unhackable": the target is defence in depth and no known flaws in payment and stock logic, backed by tests.

## Anti-goals (a failure even if it "works")

- A customer charged twice, charged without an order, or an order marked paid without money received.
- A product oversold.
- The owner needing code changes for routine updates.
- Any secret, service key or customer PII reachable from the browser.

## Constraints

- Existing project: Next.js 16 (App Router, React 19, TypeScript). One codebase; the owner chose a separate dashboard, built as a separate protected area (`/admin`) of the same app, structured so it can move to its own subdomain later.
- Owner chose Supabase (managed Postgres, Auth, Storage). Hosting assumed managed and auto-scaling (Vercel). Traffic assumed a few thousand visitors per day, with sale-day spikes.
- Razorpay merchant account is held by the owner's uncle; live keys arrive later. All development runs in Razorpay test mode.
- India: prices in INR stored as integer paise; consent and privacy handled to the Digital Personal Data Protection Act's expectations (notice, purpose-bound consent, withdrawal).

## Approaches considered

| | What | Trade-off |
|---|---|---|
| **A (chosen)** | Everything in this Next.js project on Supabase; dashboard is a separate protected area | One codebase and deploy; least to run. Dashboard shares the deployment, so access is separated by login and 2FA, not by machine. |
| B | Separate API service, shop and dashboard apps | Strong separation, more to operate and secure. Overkill at this scale. |
| C | Supabase/Firebase features only, no custom server logic | Fast start, but payment and stock rules scatter across vendor features. Rejected for the money path. |

## Architecture

```
Browser --TLS--> Next.js on Vercel (CDN, route handlers, server actions)
                   |-- Supabase Postgres (data, RLS, stock functions, pg_cron)
                   |-- Supabase Auth (customers, admin; TOTP 2FA)
                   |-- Supabase Storage (product images, owner uploads)
                   |-- Upstash Redis (rate limits)
                   |-- Cloudflare Turnstile (bot check)
                   '-- Razorpay (orders, checkout, webhooks)
```

- Public pages read products from the database with tag-based caching; the dashboard revalidates the tag on every save, so edits show instantly while traffic is served from cache.
- All writes and every secret live in server code. The browser holds only the public Supabase URL/anon key and the public Razorpay key id; the service-role key and Razorpay secret are server-only environment variables.

## Data model (Postgres)

- `products`, `variants` (sku, size, colour, price_paise, mrp_paise, `on_hand`, `reserved`). Constraints: `on_hand >= 0`, `reserved >= 0`, `reserved <= on_hand`.
- `customers` (auth user link, name, email, phone encrypted + HMAC for lookup), `addresses` (encrypted fields, `is_default`, optional lat/lng), `consents` (type: cookies/analytics/marketing/terms, granted, timestamp, policy version).
- `carts`, `cart_items`; `orders` (status, totals in paise, price snapshot per item, gift fields: `is_gift`, message, wrap, recipient name), `order_items`.
- `stock_reservations` (order, variant, qty, `expires_at`).
- `payments` (order, Razorpay order id, payment id, amount, status), `payment_events` (Razorpay event id, **unique**), `audit_log` (append-only: actor, action, before/after).
- **GST (the shop is GST-registered, so every order needs a tax invoice):** `products` carry `hsn_code` and `gst_rate`; `orders` carry `place_of_supply` (delivery state), a per-order tax breakdown (CGST+SGST when delivery state equals the seller's state, IGST otherwise) and a gap-free `invoice_number` from a per-financial-year sequence. Seller GSTIN, legal name, address and state are dashboard Settings. A PDF invoice is generated on order confirmation, stored in Storage, emailed to the customer and downloadable from the owner dashboard. Prices stay tax-inclusive; the invoice shows the taxable value and tax split backed out of the inclusive price.

## Database structure (one database, separate schemas)

One Supabase Postgres project, divided into schemas so each area is isolated without splitting the database:

| Schema | Holds | Who can touch it |
|---|---|---|
| `catalog` | products, variants, stock, categories, pincodes | public read through views; writes by admin server code only |
| `sales` | carts, orders, order items, reservations, invoices | customer sees own rows; writes by checkout server code only |
| `payments` | payments, payment events, refunds | server only (no browser access at all) |
| `identity` | customers, addresses (encrypted), consents | customer sees own rows |
| `ops` | audit log, settings, alerts | admin server code only; audit log append-only |

Each area uses its own database role with the minimum permissions. **Separate databases are deliberately not used:** an order needs stock reservation, order creation and payment state to change together in one transaction, which only works inside one database. Splitting them would reintroduce the oversell and half-paid-order bugs this design exists to prevent. If scale ever demands it, schemas can be moved out later because the boundaries are already drawn.

- Row Level Security enabled on every table, deny by default. Customers read only their own rows; admin writes go through server code checking the admin role and 2FA level.

## Checkout flow

1. Cart is server-side (guest cart by signed cookie, merged into the account at login). Prices always come from the database.
2. Address step: pick a saved address (default preselected), add a new one, or "Use my location": browser geolocation, reverse-geocoded **server-side** to a prefilled editable form. Customer confirms; may save as default. Pincode checked against serviceable areas.
3. Details step: name, mobile number, email (validated by format and normalisation; not SMS-verified), gift options (gift toggle, message, wrap, hide-price slip), optional "send me updates" tick (separate, unticked, recorded as a consent).
4. Payment step: COD or online (Razorpay).
5. Place order: one server transaction re-prices the cart, reserves stock, creates the order, then branches by payment method.

## Inventory and the last-unit race

Reservation is one atomic statement per variant: `UPDATE variants SET reserved = reserved + :qty WHERE id = :id AND on_hand - reserved >= :qty RETURNING ...`, inside the order transaction. If any line fails, the whole transaction rolls back, so only one of two simultaneous buyers can succeed; the loser is told the item just sold out. Row locks make this safe without application-level locking.

- Online: stock is reserved for 15 minutes while the customer pays; on payment success it is committed (`on_hand -= qty`, `reserved -= qty`); on failure or expiry a `pg_cron` job releases it.
- COD: stock is committed at placement.
- Dashboard stock edits write an audit row and cannot set `on_hand` below `reserved`.

## Payments (the critical path)

**Razorpay online flow**
1. Server creates the order and a Razorpay Order for the server-computed `total_paise`, with an idempotency key.
2. Client opens Razorpay Checkout (handles UPI intent apps, UPI QR, net banking, cards, wallets).
3. Return path: server verifies the signature (`HMAC_SHA256(razorpay_order_id|razorpay_payment_id, key_secret)`, constant-time compare) before showing success.
4. **Webhook is the source of truth** (`payment.captured`, `payment.failed`, `order.paid`, `refund.*`): verify the signature over the raw body, insert the event id into `payment_events` (unique, so replays are no-ops), check amount and currency equal the order, then apply the state transition in one transaction.
5. Order status is a forward-only state machine: `created -> payment_pending -> paid -> confirmed -> packed -> shipped -> delivered`, plus `failed`, `cancelled`, `refunded`. Out-of-order events cannot move it backward.
6. Reconciliation job (every few minutes): for orders stuck in `payment_pending`, fetch the payment from Razorpay and apply the same transition, so a missed webhook never loses a paid order.
7. Refunds are issued from the dashboard through the Razorpay API with an idempotency key and recorded in `payments` and `audit_log`.

**COD flow:** order is `cod_pending`; limits apply (maximum order value, one open COD order per phone per day, bot check required); the owner marks it collected/delivered in the dashboard.

Keys live only in server environment; test and live keys are separate environments; nothing about payments is logged beyond ids and statuses.

## Authentication and sessions

- **Owner/admin:** email and password plus **mandatory TOTP 2FA**, no public signup (owner invited once), short sessions, re-auth for sensitive actions (refunds, stock override, user changes). Failed-login backoff and lockout.
- **Customers:** guest checkout allowed; optional account via email and password or email magic link (Supabase Auth). Cookies are `HttpOnly`, `Secure`, `SameSite=Lax`.
- Passwords are hashed by Supabase Auth (bcrypt); no passwords handled in app code.

## Security layers

1. Transport: HTTPS everywhere, HSTS preload.
2. Headers: strict nonce-based CSP, `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy` (geolocation allowed only on checkout), frame denial.
3. Requests: schema validation (zod) on every input; Origin check on all state-changing routes; no raw SQL string building.
4. Rate limiting (Redis, sliding window), by IP and by identity: login/signup strict (for example 5 per minute), checkout and payment routes moderate, public reads generous, webhook route accepts only validly signed requests. Fail closed on auth and payment routes if the limiter is unavailable.
5. Bots: Cloudflare Turnstile on signup, login after failures, and checkout/COD.
6. Data: RLS on every table; field-level AES-256-GCM encryption of phone and address with a server-held key (rotatable); HMAC lookup column for phone; backups with point-in-time recovery enabled.
7. Admin: separate area, role plus 2FA enforced server-side, append-only audit log.
8. Supply chain and ops: dependency audit in CI, secrets only in the host's secret store, error monitoring that scrubs PII.

## Consent and cookies

Cookie banner on first visit: only strictly necessary cookies by default; analytics opt-in. Marketing updates are a separate, unticked checkbox at checkout and in account settings. Every grant and withdrawal is stored with time and policy version. Terms and privacy pages (the Customer care page sections) are placeholders for the owner's real text.

## Edge cases and failure strategy

| Case | Handling |
|---|---|
| Two buyers, one unit | Atomic reservation; loser sees "just sold out" |
| Customer closes tab after paying | Webhook and reconciliation complete the order |
| Webhook delivered twice or late | Unique event id; forward-only state machine |
| Paid amount differs from order | Order flagged `payment_mismatch`, not auto-confirmed, owner alerted |
| Payment fails or abandons | Reservation released on expiry; order `failed` |
| Price edited mid-checkout | Total recomputed at place-order; customer shown the change |
| Double click / retry | Idempotency keys on order creation and payment creation |
| Razorpay down | Online option hidden with a notice; COD stays available |
| Database slow/down | Cached catalogue stays readable; checkout shows a friendly pause message; no partial orders |
| Redis down | Auth and payment routes fail closed with in-memory per-instance limits as a fallback |
| Traffic spike | CDN-cached pages, pooled DB connections, writes limited to cart/checkout |
| Owner deactivates a product with carts holding it | Cart flags it unavailable at checkout |

## Delivery order (separate sub-projects)

1. Foundation: Supabase schema, RLS, products/stock read from DB, admin login with 2FA, dashboard for products, images and stock.
2. Customers: cart, accounts, guest flow, consent and cookie banner.
3. Checkout: addresses (saved default, live location), contact and gift form, COD, stock reservation, order management.
4. Online payments: Razorpay order, checkout, webhooks, reconciliation, refunds.
5. Hardening: rate-limit tuning, load test, security review checklist, backup and restore drill, monitoring.

Each sub-project gets its own plan and tests; the payment state machine and stock functions are covered by automated tests, including concurrent-reservation tests, and by an end-to-end run in Razorpay test mode before live keys are used.

## Decided by the owner

- Supabase for the database and auth; separate dashboard for the owner, with his own login and password.
- No SMS verification; collect phone and email.
- COD plus Razorpay (UPI apps, QR, net banking, cards, wallets); cards via Razorpay only.
- Cookie consent, marketing consent, rate limiting, secure authentication are required.

## Left to the builder

Table and column details, zod schemas, exact rate-limit numbers, 2FA enrolment screens, dashboard layout, email templates, test structure.

## Decided by me (open to correction)

- Mandatory 2FA for the owner login; Turnstile instead of SMS for bot protection.
- Guest checkout allowed; accounts optional.
- Reservation window 15 minutes; COD limits as above (numbers to confirm).
- Live-location address uses a server-side reverse-geocoding adapter (free OpenStreetMap service for development, Google Maps Geocoding for production).
- Hosting on Vercel with Upstash Redis.
- **Order totals are configurable, not hard-coded.** An order stores `subtotal`, `shipping`, `cod_fee`, `tax_included` and `total` in paise. Prices are tax-inclusive (standard for Indian consumer pricing). Shipping fee, free-shipping threshold, COD fee and COD maximum are a **Settings** screen in the dashboard (defaults: flat shipping, no COD fee, COD maximum 5,000 INR), so the owner changes them without code. The Razorpay amount check always compares against the stored `total`.
- **Serviceable pincodes** are a dashboard-editable table (add/remove, with an "allow all" switch), not a config file.
- **COD abuse:** the phone number is unverified, so the "one open COD order per phone per day" rule is a *flag* for the owner to review, not a hard block. Hard blocks come from rate limits per IP/device and the bot check.
- **Order alerts** (new order, payment mismatch, stuck payment, low stock) go by **email** to an address set in dashboard Settings; WhatsApp can be added later behind the same alert function.
- **Refunds:** full and partial refunds are in scope (Razorpay supports both). Order states include `partially_refunded` and `refunded`; the refund screen shows the refundable amount.
- **Admin separation:** `/admin` is a gated route group now, with its own session cookie scoped to that path and its own login page; moving to a subdomain later means changing the cookie domain and routing, not the data model.
- **Template state:** the product shape is driven by the database schema (the template reads products only through `lib/data`), so the schema leads and the template is adapted to it.
- **Accounts and cost (owner decision: start on the free tier, move to paid only if genuinely needed):** build, test and launch on free tiers (Supabase, Vercel, Upstash, Turnstile). The paid-plan question is decided once the owner's product list is known, because catalogue size, image storage and traffic decide it. The risks of the free tier to check at that point, because they matter for a live shop: free Supabase projects pause after a period of inactivity, have no point-in-time recovery, and have fixed storage, database and bandwidth caps (verify the current limits on Supabase's pricing page). Mitigations if staying free: a scheduled automatic database export to storage the owner controls, an uptime/keep-alive ping, and product images compressed before upload.
- **Paid-plan trigger checklist:** more than a few hundred products with several images each, sustained daily traffic near the bandwidth cap, any pause or outage affecting orders, or the owner wanting restorable backups.

## Open questions for the owner

1. The shop's GST details: GSTIN, registered legal name and address, state; HSN code and GST rate per product (needed for invoices; can be entered later in the dashboard, but are required before real orders).
2. The product list (names, sizes/colours, prices, stock, number of images): this also decides whether the free tier is enough.
3. Returns policy wording for the Customer care page (not blocking the build).
