-- Apply with a migration role. Grant SELECT, INSERT and DELETE on product_images to the runtime role.
BEGIN;
ALTER TABLE blossom_store.products
  ADD COLUMN IF NOT EXISTS fabric text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS fit text NOT NULL DEFAULT '',
  ADD COLUMN IF NOT EXISTS photos jsonb NOT NULL DEFAULT '[]';

CREATE TABLE IF NOT EXISTS blossom_store.product_images (
 id uuid PRIMARY KEY,
 slug text NOT NULL REFERENCES blossom_store.products(slug),
 full_image bytea NOT NULL,
 thumbnail bytea NOT NULL
);
CREATE INDEX IF NOT EXISTS images_by_product ON blossom_store.product_images(slug);
COMMIT;
