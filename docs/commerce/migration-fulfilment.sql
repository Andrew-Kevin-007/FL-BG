BEGIN;
ALTER TABLE blossom_store.orders
  ADD COLUMN IF NOT EXISTS fulfilment text NOT NULL DEFAULT 'processing'
    CHECK (fulfilment IN ('processing','packed','shipped','delivered')),
  ADD COLUMN IF NOT EXISTS courier text,
  ADD COLUMN IF NOT EXISTS tracking text;
CREATE INDEX IF NOT EXISTS order_history ON blossom_store.orders(customer_id,created_at DESC);
CREATE INDEX IF NOT EXISTS order_queue ON blossom_store.orders(created_at DESC,id DESC);
COMMIT;
