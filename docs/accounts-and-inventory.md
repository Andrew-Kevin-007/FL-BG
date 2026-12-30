# Accounts and the collection desk

Customers visit `/account` to create an account, sign in with an emailed code, or edit their display name. Guest browsing stays open. A verified user has a stable ID at the identity provider. The profile lives under that ID and updates always use the current user’s bearer token. Configure a single identity tenant with isolated user records. Provisioning one database per visitor would prevent consistent identities across devices.

## Connect identity

The supplied adapter uses Supabase Auth independently of the catalogue database. A different identity service needs an adapter for the operations and identity fields in `lib/auth/provider.ts`. An arbitrary database URL alone cannot authenticate a customer.

| Server environment variable | Value |
| --- | --- |
| `BLOSSOM_AUTH_URL` | HTTPS origin of the Supabase project |
| `BLOSSOM_AUTH_PUBLISHABLE_KEY` | A publishable key for that project |
| `BLOSSOM_PUBLIC_URL` | Canonical HTTPS site origin used for same-origin writes. `BLOSSOM_APP_ORIGIN` can override it for a deployment |
| `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN` | TLS Redis REST endpoint and scoped credentials for Blossom’s sessions, counters and reminder lease |
| `BLOSSOM_SESSION_KEY` | 32 random bytes encoded as 64 hexadecimal characters. Keep exclusively in the host secret store |
| `BLOSSOM_TRUSTED_IP_HEADER` | Required in production, and set it in ALL environments including preview deployments (a missing value makes every checkout, sign-in and mail request return 503). The header the deployment ingress overwrites (`x-real-ip` on Vercel, `cf-connecting-ip` behind Cloudflare); it must hold a single IP, except `x-forwarded-for`, where the first entry is used and the proxy must set it rather than append to a client value. The ingress must prevent direct access that bypasses it |
| `BLOSSOM_OWNER_USER_ID` | Exact provider user ID of the sole owner |

1. Enable email sign-in, account creation, email confirmation and TOTP in the identity project. Configure authenticated outbound SMTP. Set the confirmation and magic-link email templates to include the numeric code (`{{ .Token }}`). Set code length to 6–10 digits, short expiry and provider-side send/verification throttling. The account screen requests explicit sign-up for new customers.
2. Provision a verified owner identity privately and set a strong password. Set `app_metadata.blossom_role` to `owner` in the provider’s privileged administration environment. Use its immutable user UUID for `BLOSSOM_OWNER_USER_ID`. Customer-editable profile metadata has no role in granting access.
3. In a trusted setup session, sign the owner in with that password and enrol a TOTP authenticator using the provider’s authenticated `mfa.enroll({ factorType: 'totp' })` flow. The owner scans its QR code and verifies a code with `mfa.challengeAndVerify`. Complete this before opening the public owner login. Recovery and replacement of the owner’s device use the identity administrator’s verified recovery procedure. [Supabase MFA guide](https://supabase.com/docs/guides/auth/auth-mfa)
4. Open `/admin`, sign in with the owner password and confirm a fresh authenticator code. A customer session, an owner email-code session, and a password-only owner session all lack inventory privileges. Each protected request rechecks the provider user, owner ID, trusted role, auth method and authenticated token assurance. Removing the provider role denies the next privileged request.
5. Rotate `BLOSSOM_SESSION_KEY` to invalidate every stored session during incident response. Opaque session IDs rotate after each authentication stage. Redis stores a hash of the ID and an AES-256-GCM-encrypted provider token. The browser gets an HttpOnly, same-site cookie, marked Secure with a host-only prefix in production. Owner sessions last at most 15 minutes after MFA. Customer sessions last at most an hour. Signing out deletes the server record. Configure Redis TLS and backups according to the deployment’s retention policy. Do not log cookies, authorization headers, credentials or emailed codes.

The distributed limiter applies independent network and email/account quotas, returns HTTP 429 with a retry interval and stops protected work when Redis is unavailable. Network quotas count each IPv4 address and each IPv6 /64. Sign-in quotas count an email address per network (5 in 10 minutes), so failed attempts elsewhere cannot lock the owner out, with a ceiling of 30 an hour per address. Email forms allow one message a minute and three a day per address. In production, a missing or unreadable trusted IP header stops anonymous requests with HTTP 503 instead of pooling every visitor into one bucket; local development shares one bucket. Before launch, exercise the quota behind the actual load balancer and verify the chosen header is overwritten. [Redis REST reference](https://upstash.com/docs/redis/features/restapi)

## Use the collection desk

Create a named draft or publish a complete piece. The desk generates the product link. Select sizes and colours in the stock editor. On-hand quantities include reserved units; availability deducts current reservations. Each piece has an adjustable low-stock threshold. The desk refreshes the warning list every minute while visible. Set a lower sale price and optional start/end times for a limited offer. The editor interprets these times in the owner’s local time zone and submits UTC timestamps. Removing a piece archives it from the public shop. A stale edit receives a conflict and must be reopened using current inventory.

Open **Orders** to review placed orders. Use **Show delivery details** for a paid order and follow the [dispatch steps](owner-guide.md#pack-and-dispatch-orders). This view reads live records from the protected commerce service. Connect the catalogue and payment services as described in their integration guide.

## Send low-stock reminders

Set `BREVO_API_KEY`, a verified sender address in `BLOSSOM_MAIL_SENDER`, the owner’s recipient in `BLOSSOM_STOCK_ALERT_EMAIL`, and a per-deployment random secret of at least 32 characters in `BLOSSOM_STOCK_REMINDER_SECRET`. Configure a private scheduler to POST `/api/operations/stock-reminder` with that secret as its Bearer authorization. Keep the credential out of URLs. Schedule one run every morning in the owner’s time zone and retry transient failures after at least 90 seconds.

The service sends a digest when at least one variant meets its threshold. Concurrent runs share a Redis lease and accepted sends are recorded by UTC date. The provider also receives a stable per-day idempotency key for immediate retries. Alerts continue on subsequent days until available stock increases or the owner adjusts the threshold. The on-screen warning list works independently of the email settings. [Brevo idempotency](https://developers.brevo.com/docs/heterogenous-versions-batch-emails)

## Verify a staging connection

Run `node --experimental-transform-types --test tests/identity.test.mjs` with Node 24 to exercise the routes and role checks using isolated provider data. In staging, verify delivery of a customer code, create two test users and check that each can edit only their own profile. Confirm the owner’s password-plus-authenticator flow, expiry and sign-out. Exercise product edits, a conflicting stock update and the stock digest with a test recipient before switching to the merchant’s accounts.
