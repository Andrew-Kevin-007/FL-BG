-- Apply once as a migration role, then grant the runtime role the permissions in the integration guide.
BEGIN;
CREATE SCHEMA blossom_store;
REVOKE ALL ON SCHEMA blossom_store FROM PUBLIC;
CREATE TABLE blossom_store.products (
 slug text PRIMARY KEY, name text NOT NULL, subtitle text NOT NULL, category text NOT NULL,
 is_new boolean NOT NULL, active boolean NOT NULL DEFAULT true,
 price integer NOT NULL CHECK(price > 0), sale_price integer CHECK(sale_price > 0 AND sale_price < price),
 sale_start timestamptz, sale_end timestamptz, threshold integer NOT NULL CHECK(threshold >= 0),
 version integer NOT NULL DEFAULT 1,
 CHECK ((sale_start IS NULL OR sale_end IS NULL OR sale_end > sale_start) AND
        (sale_price IS NOT NULL OR (sale_start IS NULL AND sale_end IS NULL)))
);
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
ALTER TABLE blossom_store.products
  ADD COLUMN IF NOT EXISTS draft boolean NOT NULL DEFAULT false,
  ALTER COLUMN price DROP NOT NULL,
  DROP CONSTRAINT IF EXISTS published_piece;
ALTER TABLE blossom_store.products ADD CONSTRAINT published_piece
  CHECK (NOT active OR (NOT draft AND price IS NOT NULL));
CREATE VIEW blossom_store.prices AS SELECT slug,
 CASE WHEN sale_price IS NOT NULL AND (sale_start IS NULL OR now() >= sale_start)
 AND (sale_end IS NULL OR now() < sale_end) THEN sale_price ELSE price END AS current_price
 FROM blossom_store.products;
CREATE TABLE blossom_store.variants (
 slug text REFERENCES blossom_store.products, size text NOT NULL, colour text NOT NULL,
 on_hand integer NOT NULL CHECK(on_hand >= 0), reserved integer NOT NULL DEFAULT 0 CHECK(reserved BETWEEN 0 AND on_hand),
 PRIMARY KEY (slug, size, colour)
);
CREATE TABLE blossom_store.orders (
 id uuid PRIMARY KEY, attempt_hash text NOT NULL UNIQUE, fingerprint text NOT NULL, customer_id text,
 delivery text NOT NULL, items jsonb NOT NULL, total integer NOT NULL CHECK(total > 0), shipping integer NOT NULL CHECK(shipping >= 0),
 state text NOT NULL DEFAULT 'pending' CHECK(state IN ('pending','paid','expired','review')),
 link_id text UNIQUE, link_url text, expires_at timestamptz NOT NULL, created_at timestamptz DEFAULT now() NOT NULL,
 last_check timestamptz, contact_email text NOT NULL, contact_phone text NOT NULL
);
ALTER TABLE blossom_store.orders
  ADD COLUMN IF NOT EXISTS fulfilment text NOT NULL DEFAULT 'processing'
    CHECK (fulfilment IN ('processing','packed','shipped','delivered')),
  ADD COLUMN IF NOT EXISTS courier text,
  ADD COLUMN IF NOT EXISTS tracking text;
CREATE INDEX IF NOT EXISTS order_history ON blossom_store.orders(customer_id,created_at DESC);
CREATE INDEX IF NOT EXISTS order_queue ON blossom_store.orders(created_at DESC,id DESC);
CREATE INDEX pending_expiry ON blossom_store.orders(expires_at) WHERE state='pending';
CREATE INDEX pending_email ON blossom_store.orders(contact_email) WHERE state='pending';
CREATE INDEX pending_phone ON blossom_store.orders(contact_phone) WHERE state='pending';
CREATE INDEX pending_customer ON blossom_store.orders(customer_id) WHERE state='pending';
CREATE TABLE blossom_store.audit (
 id bigint GENERATED ALWAYS AS IDENTITY PRIMARY KEY, actor text NOT NULL, action text NOT NULL,
 subject text NOT NULL, recorded_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE blossom_store.payment_events (id text PRIMARY KEY, order_id uuid NOT NULL REFERENCES blossom_store.orders);
COMMIT;
