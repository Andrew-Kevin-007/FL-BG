# Managing the collection

## Sign in to the owner workspace

The public review site only shows the sample collection. Once the merchant service is connected, open `/admin` on the store domain. Enter your owner email and password, then the six-digit code from your authenticator. Never share a code. If you lose the phone, contact the person who set up your account for recovery.

Save your work before leaving the desk. Access expires after 15 minutes and signing in again closes the previous session. Sign out on shared devices.

## Update stock from a phone

Sign in at `/admin`. Search by name, choose **Update stock** and select a colour. Enter the total pieces on hand, including pieces held for checkout. Blank means the size is not offered. Zero means sold out. The held quantity is the minimum until those checkouts settle. Switch colours without saving between them. Choose **Save stock** once.

If someone else changed the same product, reopen it and verify the latest stock before trying again. In practice mode, all changes disappear when the page reloads.

Open **Stock to review** and tap any alert to go directly to its colour.

## Add a product

Choose **Add product** and type a name. **Save draft** keeps incomplete work private. Pressing Enter to submit a new piece also saves a draft. Use **Edit** to continue later. In practice mode even saved drafts disappear on reload.

Look for **Unsaved changes** beside the save controls. The desk shows the lock time in India Standard Time and warns you two minutes before it locks. Save before switching devices or closing your phone. Unsaved work cannot be recovered after a session ends.

For a similar piece, use **Duplicate**. The new copy starts with zero stock and no photos, reservations or sale. Check the name and all quantities.

1. Complete the listing. Enter the name, category, selling price in rupees and a short description. Add fabric and fit information from the garment specification. Blossom creates the product link.
2. Enter sizes and stock for each colour. Choose a new colour in the same menu to add it.
3. Add up to six JPEG, PNG or WebP photographs, each under 20 MB. Choose a cover and assign colours where needed. Keep a shared photo or supply every colour.
4. Check each preview. Sale dates and low-stock alerts are optional. **Publish product** makes the listing visible. Use **Remove from shop** to archive a listing.

## Photograph a garment

Use indirect daylight and a plain backdrop. Include the full garment. Keep original files separately. The shop stores processed images at 1600 × 2000 with 480 × 600 thumbnails.

- **Original photo** centres the picture and fits it inside a white frame. Use this for real hangers, folded garments and details.
- **Shirt on a hanger** is for a front-facing shirt laid straight, without a hanger, on a contrasting solid backdrop. It isolates the outline and adds a wood hanger behind the neckline. It cannot unfold a shirt, reconstruct a missing sleeve or accurately separate similar colours. Check for missing edges, haloing and collar alignment. Remove a poor preview and retake the photo or use Original photo.

## Pack and dispatch orders

In **Orders**, select **Needs attention** for outstanding paid orders and payments awaiting review. Open an order and choose **Show delivery details** when packing. Each address lookup is recorded. Check payments marked for review with the provider before taking any action.

For a paid order choose **Mark packed**, enter the delivery method and optional tracking number, then **Mark dispatched**. Confirm delivery after the parcel arrives. Check the reference before confirming each change. These steps update the website only. They do not book a courier or send messages.

Signed-in buyers can check their latest 25 paid or review orders at `/account`. A guest can recheck the latest receipt on the same browser for 24 hours. The local **Orders** tab has a resettable practice order.

## Deployment

Fresh installs use [schema.sql](commerce/schema.sql). Existing databases need [the media migration](commerce/migration-2026-12-30.sql), [the owner migration](commerce/migration-owner.sql) and [the fulfilment migration](commerce/migration-fulfilment.sql) before deploying this version. Grant the runtime role SELECT, INSERT and DELETE on blossom_store.product_images. Back up this table with the products table. Test uploads and removal in staging. Removed images may remain cached for up to a day.
