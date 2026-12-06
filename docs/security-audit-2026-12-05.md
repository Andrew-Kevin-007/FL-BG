# Blossom storefront security audit (2026-12-05)

Read-only audit by the security-reviewer agent; saved here by Stark. Scope: app/api/** (10 routes), lib/email/actions.ts, lib/auth/*, lib/commerce/*, next.config.ts, docs/commerce/schema.sql, README and docs/accounts-and-inventory.md. No proxy.ts/middleware exists; each handler does its own checks. `npm audit --omit=dev`: 0 vulnerabilities.

## CRITICAL
None found.

## HIGH
- **H1. Shared rate-limit bucket** (lib/auth/security.ts:87-90). With `BLOSSOM_TRUSTED_IP_HEADER` unset, all anonymous visitors share one bucket: 8 POSTs / 15 min to /api/checkout block every customer; 18 / 10 min block sign-in; 12 / 10 min block contact and newsletter. Fix: in production fail closed when the header is unset (Vercel: `x-real-ip`); drop "optional" from the docs.
- **H2. Anonymous stock hoarding** (lib/commerce/checkout.ts:61,71-73,130-133,152; app/api/checkout/route.ts:30; security.ts:90). Up to 20 lines x 10 units reserved for 40+ min per unpaid checkout; IPv6 limited per /128. Fix: bucket IPv6 by /64; cap qty per line (3-5) and units per order (~10); refuse a new pending order for a contact that already has one; shortest Razorpay link expiry; reconcile every 2-5 min.

## MEDIUM
- **M1. CSP lacks default-src / script-src / connect-src** (next.config.ts:157). Nonces are incompatible with partial prerendering in Next 16, so use a 'self' allow-list: `default-src 'self'; script-src 'self' 'unsafe-inline'; connect-src 'self'; img-src 'self' data: https:; media-src 'self' https:; style-src 'self' 'unsafe-inline'; font-src 'self'; upgrade-insecure-requests`.
- **M2. Email-keyed limits allow lockout** (app/api/auth/[action]/route.ts:36): 5 bad tries / 10 min on the owner's email locks the owner out. Fix: key on email + IP (/64), keep a higher per-email ceiling (e.g. 30/h).
- **M3. Unlimited, uncached public DB reads** (app/api/commerce/catalog/route.ts:8, app/api/market/route.ts:31; pool max 5). A flood starves checkout and webhooks. Fix: rate-limit both, or cache the public catalogue 30-60 s.

## LOW
- L1 delivery ciphertext has no AAD (payments.ts:33-44): bind to order id, add key version.
- L2 one key for AES and HMAC (checkout.ts:108, payments.ts:34): derive subkeys with HKDF.
- L3 webhook event-id header unsigned (webhook/route.ts:46): also dedupe on (link id, event type) or skip terminal orders.
- L4 webhook secret length unenforced (payments.ts:47): require 32+ chars.
- L5 no explicit HSTS / COOP (next.config.ts:153-158): add `Strict-Transport-Security: max-age=63072000; includeSubDomains`, `Cross-Origin-Opener-Policy: same-origin`.
- L6 Brevo opt-in fetch lacks `redirect: "error"` (subscriptions.ts:131).
- L7 1-per-60s per address lets rotating IPs send ~1,440 confirmations/day (actions.ts:12): add 3/day per address.
- L8 one bad delivery blob 503s the whole orders list, no audit row for PII reads (orders/route.ts:20).
- L9 country headers trusted on any host (market/route.ts:45): display prices only.
- L10 owner-login 403 "Enrol your authenticator" confirms a correct password (auth route:52-55): return the generic failure.

## Already done well
Owner access = password + verified TOTP + aal2 + exact owner UUID + role. Opaque __Host- session cookies, Redis-stored hashed IDs, sealed tokens, rotation per stage, short TTLs. Origin + Sec-Fetch-Site checks fail closed. All SQL parameterised; least-privilege DB role. Server-side pricing, ordered locks, conditional stock updates, idempotent retries. Webhook HMAC over raw body with timing-safe compare and an idempotent event table. Timing-safe bearer secrets. No order IDOR. Generic errors, private no-store caching, fixed-host fetches with timeouts.

## Not checked
Live exploits, the test suite under attack conditions, and the Supabase/Razorpay/Upstash dashboards.
