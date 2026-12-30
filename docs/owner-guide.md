# Managing the collection

## Update stock from a phone

Sign in at `/admin`. Search by name, choose **Update stock** and select a colour. Enter the total pieces on hand, including pieces held for checkout. Blank means the size is not offered. Zero means sold out. The held quantity is the minimum until those checkouts settle. Switch colours without saving between them. Choose **Save stock** once.

If someone else changed the same product, reopen it and verify the latest stock before trying again. In practice mode, all changes disappear when the page reloads.

## Add a product

1. Choose **Add product**. Enter the name, category, selling price in rupees and a short description. Add fabric and fit information from the garment specification. Blossom creates the product link.
2. Enter sizes and stock for each colour. Choose a new colour in the same menu to add it.
3. Add up to six JPEG, PNG or WebP photographs, each under 20 MB. Choose a cover and assign colours where needed. Keep a shared photo or supply every colour.
4. Check each preview. Sale dates and low-stock alerts are optional. **Publish product** makes the listing visible. Use **Remove from shop** to archive a listing.

## Photograph a garment

Use indirect daylight and a plain backdrop. Include the full garment. Keep original files separately. The shop stores processed images at 1200 × 1500 with 480 × 600 thumbnails.

- **Original photo** centres the picture and fits it inside a white frame. Use this for real hangers, folded garments and details.
- **Shirt on a hanger** is for a front-facing shirt laid straight, without a hanger, on a contrasting solid backdrop. It isolates the outline and adds a wood hanger behind the neckline. It cannot unfold a shirt, reconstruct a missing sleeve or accurately separate similar colours. Check for missing edges, haloing and collar alignment. Remove a poor preview and retake the photo or use Original photo.

## Deployment

Fresh installs use [schema.sql](commerce/schema.sql). Existing databases need [the media migration](commerce/migration-2026-12-30.sql) before deploying this version. Grant the runtime role SELECT, INSERT and DELETE on blossom_store.product_images. Back up this table with the products table. Test uploads and removal in staging. Removed images may remain cached for up to a day.
