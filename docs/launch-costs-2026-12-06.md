# Blossom launch costs, read 2026-12-06

Exchange rate: 1 USD = 93.098 INR (open.er-api.com/v6/latest/USD, updated 2026-12-06 00:02 UTC; read 2026-12-06). INR figures below = USD x 93.1, rounded. Prices exclude GST/VAT unless stated. Everything marked UNVERIFIED could not be read on an official page.

## 1. Vercel
- Hobby limits (https://vercel.com/pricing and https://vercel.com/docs/plans/hobby, read 2026-12-06): 100 GB Fast Data Transfer, 10 GB Fast Origin Transfer, 1M function invocations, 4 CPU-hrs Active CPU, 360 GB-hrs memory, 1M CDN requests, 5K image transformations, function max duration 300 s. Hobby cannot buy more usage; Vercel can pause a Hobby team that goes over (https://vercel.com/docs/limits/fair-use-guidelines, last_updated 2026-11-12).
- Commercial use: NOT allowed. Terms of Service, section 4: "You shall only use the Services under a Hobby plan for your personal or non-commercial use." (https://vercel.com/legal/terms, read 2026-12-06). A paid store needs Pro.
- Pro: $20/month per Developer seat (about INR 1,862); Viewer seats free. Includes $20 usage credit and 1 TB Fast Data Transfer. Overage: $0.60 per 1M invocations, $0.128/hr Active CPU, $0.0106 per GB-hr memory, $0.15/GB data (starting), image transformations $0.05 per 1K (https://vercel.com/pricing, https://vercel.com/docs/plans/hobby, https://vercel.com/docs/limits/fair-use-guidelines).
- Extras for a small store: none expected at under 10K visits; the $20 credit covers it. Password protection add-on is $20/project/month (not needed).

## 2. Alternatives
- Netlify (https://www.netlify.com/pricing/, read 2026-12-06): Free $0, 300 credits/month; Personal $9/month (INR 838), 1,000 credits; Pro $20/month (INR 1,862), 3,000 credits. Credits: 15 per production deploy, 20 per GB bandwidth, 10 per GB-hr compute, 2 per 10K requests. Free-plan commercial terms: UNVERIFIED (pricing page silent; terms not read). Behaviour at credit limit: UNVERIFIED. Compatibility risk: Next.js 16 runs via Netlify's adapter (Netlify adapter status for Cache Components not checked, UNVERIFIED); medium risk.
- Cloudflare Workers (https://developers.cloudflare.com/workers/platform/pricing/, read 2026-12-06): Free 100,000 requests/day, 10 ms CPU per invocation; Paid minimum $5/month (INR 465), 10M requests and 30M CPU-ms included. Commercial-use wording: UNVERIFIED (page silent). OpenNext adapter (https://opennext.js.org/cloudflare, read 2026-12-06): "All minor and patch versions of Next.js 16" supported; PPR and `'use cache'` listed as supported; "Cache Components" not named; Node.js runtime recommended; `proxy.ts` (Node middleware) experimental; worker size cap 3 MiB free / 10 MiB paid compressed. Known-issues page lists only a Durable Object warning (https://opennext.js.org/cloudflare/known-issues). Compatibility risk: HIGH for this app. The 10 ms CPU free limit and 3 MiB size cap would not fit a Next 16 app with `pg`, server actions and Supabase Auth, so plan on Paid. `pg` TCP from Workers and Cache Components behaviour were not verified (UNVERIFIED); needs a test deploy.
- Self-host VPS, Hetzner (https://www.hetzner.com/cloud/regular-performance/, read 2026-12-06): CPX02 1 vCPU/1 GB EUR 5.49 (marked currently unavailable; 1 GB is too small to build or run Next 16 comfortably), CPX22 2 vCPU/4 GB EUR 16.99, CPX32 4 vCPU/8 GB EUR 30.49, excl. VAT, Helsinki cheapest. EUR to INR rate not fetched, so INR conversion UNVERIFIED. Compatibility risk: LOW for the app (full Node, everything works), but you own uptime, TLS, deploys, backups and security patches.

## 3. Supabase and Upstash
- Supabase Free (https://supabase.com/pricing, read 2026-12-06): 500 MB database, 50,000 MAU, 5 GB egress, 1 GB file storage, max 2 active projects. Pause rule: "Free projects are paused after 1 week of inactivity." Restore steps UNVERIFIED (billing doc page did not state them). Pro: $25/month (INR 2,327): 100,000 MAU, 8 GB disk, 250 GB egress, 100 GB storage, $10 compute credit.
- Upstash Redis (https://upstash.com/pricing/redis, https://upstash.com/docs/redis/overall/pricing, read 2026-12-06): Free 500K commands/month, 250 MB, 1 database, 10 GB bandwidth; no daily limit listed. Pay-as-you-go $0.20 per 100K commands. Fixed plan from $10/month for 250 MB. Inactivity archiving of free DBs: UNVERIFIED (not mentioned).

## 4. Brevo
- Free: 300 emails/day (about 9,000/month), up to 100,000 contacts. Cheapest paid: Starter from $9/month (INR 838), 5,000 emails/month, no daily limit. Source: Brevo help article https://help.brevo.com/hc/en-us/articles/208589409-About-Brevo-s-pricing-plans via search summary, read 2026-12-06. UNVERIFIED on the live page: https://www.brevo.com/pricing/ returned only its title to my fetch. INR price not seen.

## 5. Razorpay (https://razorpay.com/pricing/, read 2026-12-06)
- 2% platform fee per successful domestic transaction on UPI, cards, netbanking and wallets (flat across instruments). Corporate credit cards 2.15%. GST 18% on the fee, so effective 2.36% (INR 23.60 per INR 1,000). Setup, annual maintenance, refund and support fees: INR 0. Settlement T+2 standard; instant settlement is a paid add-on (price not seen). Example: 100 orders x INR 2,000 = INR 2,00,000 sales, fees about INR 4,720.

## 6. Domains
- wearblossom.com: Porkbun .com from $11.81 first year (INR 1,100) (https://porkbun.com/products/domains, read 2026-12-06); renewal price not shown for .com, UNVERIFIED.
- wearblossom.in: UNVERIFIED. Namecheap and GoDaddy India returned 403; Cloudflare Registrar page gives no amounts (at-cost only, https://www.cloudflare.com/products/registrar/). Availability of either name NOT checked.
- Renewal for both at any registrar: UNVERIFIED. Get quotes in the registrar search box before buying.

## 7. Zoho Mail (https://www.zoho.com/en-in/mail/zohomail-pricing.html, previously read, not re-read)
- Forever Free: 1 domain, 5 users, 5 GB, no IMAP/POP. Cheapest paid: Mail Lite INR 59/user/month (USD 0.63).

## (a) Monthly running cost (excl. Razorpay % and GST on software)
| Item | Minimum viable | Comfortable |
|---|---|---|
| Hosting | Cloudflare Workers Paid $5 (INR 465), needs test; or Vercel Pro $20 (INR 1,862) if you want zero adaptation | Vercel Pro $20 (INR 1,862) |
| Supabase | Free INR 0 (pauses after 1 week idle: a risk for a live shop) | Pro $25 (INR 2,327) |
| Upstash | Free INR 0 | Free INR 0 (PAYG if over 500K cmds) |
| Brevo | Free INR 0 | Starter $9 (INR 838) |
| Zoho Mail | Free INR 0 | Mail Lite x2 users INR 118 |
| Domains (.com only, then .com + .in) | about INR 92 (.com $11.81/12) | about INR 200 (.in UNVERIFIED) |
| Total | about INR 557 (Cloudflare) or about INR 1,954 (Vercel Pro) | about INR 5,345 ($57.4) |
| Razorpay | 2.36% of sales | 2.36% of sales |

## (b) Recommendation
Do not launch on Vercel Hobby: the terms bar commercial use. Recommended: Vercel Pro ($20, INR 1,862) with Supabase Free at first. It is the only option where this exact Next.js 16 app (Cache Components, server actions, `pg`) is first-party supported, so nothing needs re-testing, and one seat covers it. Keep Supabase Free until the first sales, but upgrade to Pro ($25) before launch ads, because Free pauses after a week idle. Cheapest alternative: Cloudflare Workers Paid at $5 saves about INR 1,400/month vs Vercel Pro but carries HIGH adaptation and testing risk (UNVERIFIED for `pg` and Cache Components); only worth it if the owner insists on the lowest bill. Hetzner CPX22 EUR 16.99 is about the same price as Vercel Pro but adds ops work, so it is not worth it for a first store.

Not checked: Netlify and Cloudflare free-plan commercial wording, Zoho page re-read, EUR/INR rate, domain availability and renewals, Brevo live pricing page.
