-- Upgrade an existing blossom_store database to the 2026-12-05 schema (contact columns + pending-order indexes).
-- Run once as the migration role. Idempotent and transactional: safe to re-run, and nothing is applied on failure.
--
-- What this CANNOT do: contact_email / contact_phone are keyed HMACs (key derived from BLOSSOM_DELIVERY_KEY), and the
-- delivery details they come from are AES-GCM ciphertext. Neither can be computed in SQL, so orders created before this
-- migration keep NULL contacts. Consequences:
--   * Old orders do not count towards the one-open-checkout rule. Only pending orders matter and they expire within
--     about 20 minutes, so run this when no checkout is open or accept one brief overlap.
--   * contact_* is made NOT NULL below only if no NULL remains (a fresh install, or after old rows are deleted).
--     Otherwise the columns stay nullable and a NOTICE says so; the application writes them on every new order.
--   * Old delivery records (no "v1." prefix) stay readable: the app decrypts them with the legacy key path.
BEGIN;
ALTER TABLE blossom_store.orders ADD COLUMN IF NOT EXISTS contact_email text;
ALTER TABLE blossom_store.orders ADD COLUMN IF NOT EXISTS contact_phone text;

DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM blossom_store.orders WHERE contact_email IS NULL OR contact_phone IS NULL) THEN
    RAISE NOTICE 'Orders with NULL contact_email/contact_phone remain (not backfillable); columns left nullable.';
  ELSE
    ALTER TABLE blossom_store.orders ALTER COLUMN contact_email SET NOT NULL;
    ALTER TABLE blossom_store.orders ALTER COLUMN contact_phone SET NOT NULL;
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS pending_email ON blossom_store.orders(contact_email) WHERE state='pending';
CREATE INDEX IF NOT EXISTS pending_phone ON blossom_store.orders(contact_phone) WHERE state='pending';
CREATE INDEX IF NOT EXISTS pending_customer ON blossom_store.orders(customer_id) WHERE state='pending';
COMMIT;
