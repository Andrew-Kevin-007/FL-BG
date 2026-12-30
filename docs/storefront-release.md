# Blossom storefront release

## What a visitor can do

The [public review site](https://blossom-storefront.afterlight-stellar.workers.dev) lets visitors browse 18 sample pieces, filter by available options, save favourites and review their cart. Selections stay in the browser. The samples and prices are illustrative. Anyone with the URL can view them.

The export omits the admin workspace, account pages, live forms, order records and payment endpoints. It uses per-page script hashes, [Cloudflare response headers](https://developers.cloudflare.com/workers/static-assets/headers/) and [noindex directives](https://developers.google.com/search/docs/crawling-indexing/block-indexing). The merchant application uses a fresh script nonce on each request and prevents shared caching of personal data. See the [owner access guide](accounts-and-inventory.md) for MFA enrolment and revocation.

## Design review

- **Find a piece quickly.** [Sunspel](https://www.sunspel.com/) and [Studio Nicholson](https://www.studionicholson.com/) make garment categories easy to reach. Blossom puts shirts, workwear and sportswear on the homepage and in search. Uniform enquiries have their own route.
- **Make fit understandable.** [ASKET’s Oxford shirt](https://www.asket.com/en-ww/mens-oxford-shirt-white) informed the emphasis on product details. Keep colour and availability consistent from filters through checkout. The journal shows visitors how to measure a shirt until the client supplies garment measurements.
- **Keep the shopping controls predictable.** The review included [Awwwards fashion](https://www.awwwards.com/websites/fashion/), [Designeer](https://designeer.xyz/inspiration) and [Saaspo](https://saaspo.com/). Only public [Mobbin](https://mobbin.com/discover/sites/latest) content was accessible. Blossom uses motion for feedback, respects reduced motion and lets visitors undo removals.
- **Protect the handover.** Owners can save an incomplete draft, duplicate a product without carrying over stock and change quantities from a phone. See [the owner guide](owner-guide.md).

## Release the review site

Use Node 24 or later. Run these commands from the repository root in PowerShell. Sign in with the Cloudflare CLI for the intended account before publication. Stop if a check fails.

```powershell
npm.cmd ci
npm.cmd ci --prefix cloudflare --ignore-scripts
$env:BLOSSOM_SHARE_ORIGIN = "https://blossom-storefront.afterlight-stellar.workers.dev"
npm.cmd run build:storefront
npm.cmd run test:storefront
npm.cmd --prefix cloudflare run check
npm.cmd --prefix cloudflare run deploy
```

The build uses a disposable copy, passes through only the public sharing origin and required system variables, and writes `cloudflare/out`. The checks cover the page list, local links, navigation segments, SVG arrows, the measuring guide, cache rules and script hashes. Only the final command publishes to the configured Worker. It runs the checks again and compares public responses with the local build. Run `npm run check:storefront` to repeat this comparison without deploying.

### Check the phone experience

- At 320px and a wider phone width, open the menu, choose Shirts and switch the grid size. Category links should use the same drawn arrows regardless of the device font.
- Open Quick shop and follow **How to measure a shirt**. Select Chest, Length and Sleeve using touch and the keyboard. The drawing and directions should agree even with reduced motion enabled. The guide shows a measuring method and makes no size recommendation.
- Add a sample item, change its quantity and remove it. Undo should restore the selection even if it was the last item in the cart.
- Open the partnership enquiry outline. Copying it should only update the clipboard. If copying is unavailable, the page should display selectable text.
- In isolated local practice, check the discard warning, save a private draft and update a colour’s stock. Never use practice settings in the merchant environment.

Keep the last verified export in the ignored `cloudflare/.releases/` directory on the release machine. With that history, the deploy script publishes both sets of bundles alongside the old pages, verifies new assets and then switches the pages. This reduces [version skew](https://developers.cloudflare.com/workers/versions-and-deployments/version-skew/). A machine without history publishes in one step. Checking one location cannot guarantee global propagation.

If publication stops after uploading assets, the old pages still work. If it stops after switching pages, confirm the exact release with `npm run check:storefront` and record it with `node scripts/deploy-storefront.mjs --record` once verified. To restore an earlier release, rebuild the known-good Git revision and run the same checks before publishing. Keep secrets and build outputs outside Git.

## Enable the merchant service

1. Obtain approved photos, product specifications, size charts, prices, stock, delivery rules, seller and support information. Confirm the primary domain, privacy and return terms with the owner.
2. Deploy the full Next.js server with compatible PostgreSQL and Sharp support. The static Worker cannot run it by adding secrets. Follow the [merchant setup](../README.md#connect-a-merchant-environment) for TLS, database permissions, migrations, Supabase, Redis, mail, payment callbacks and schedules.
3. Enrol the owner privately. Verify customer isolation, owner MFA, expiry, sign-out, stock conflicts and access revocation using staging identities. Protect the hosting, source control and provider administrator accounts with separate MFA and recovery procedures.
4. Restore a backup into an isolated database. Test successful, expired and cancelled payments with test credentials. Check stock reconciliation, delayed callbacks, dispatch and receipt access. Configure alerts for service failures, job failures and orders requiring review. Keep tokens, addresses and payment data out of logs.
5. Run `npm run check:launch` with the merchant settings. This checks format only. Verify published products, canonical links, share cards, structured data and the sitemap on the final domain. Submit that sitemap only after the owner approves the catalogue. Retire the review URL or retain its noindex headers.
