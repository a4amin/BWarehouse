ALTER TABLE warehouse.listings ADD COLUMN IF NOT EXISTS state text NOT NULL DEFAULT 'VIC';
ALTER TABLE warehouse.listings DROP CONSTRAINT IF EXISTS listings_state_check;
ALTER TABLE warehouse.listings ADD CONSTRAINT listings_state_check
  CHECK (state IN ('ACT','NSW','NT','QLD','SA','TAS','VIC','WA'));

ALTER TABLE warehouse.listings DROP CONSTRAINT IF EXISTS listings_category_check;
UPDATE warehouse.listings SET category = 'Kids' WHERE category = 'Kids & baby';
UPDATE warehouse.listings SET category = 'Stationaries' WHERE category = 'Books & hobbies';
ALTER TABLE warehouse.listings ADD CONSTRAINT listings_category_check
  CHECK (category IN ('Furniture','Home & living','Electronics','Clothing','Kids','Stationaries','Garden & outdoor','Bedding & linen','Kitchenware','Appliances','Sports & recreation','Mobility aids','Other'));

-- Preserve historical prices. New listings and collection requests default to donations.
ALTER TABLE warehouse.listings ALTER COLUMN price_cents SET DEFAULT 0;
ALTER TABLE warehouse.purchases ALTER COLUMN price_cents SET DEFAULT 0;
