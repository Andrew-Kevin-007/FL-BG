BEGIN;
ALTER TABLE blossom_store.products
  ADD COLUMN IF NOT EXISTS draft boolean NOT NULL DEFAULT false,
  ALTER COLUMN price DROP NOT NULL,
  DROP CONSTRAINT IF EXISTS published_piece;
ALTER TABLE blossom_store.products ADD CONSTRAINT published_piece
  CHECK (NOT active OR (NOT draft AND price IS NOT NULL));
COMMIT;
