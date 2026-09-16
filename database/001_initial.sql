CREATE SCHEMA IF NOT EXISTS warehouse;
CREATE TABLE IF NOT EXISTS warehouse.users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  name text NOT NULL,
  role text NOT NULL CHECK (role IN ('buyer','seller','superadmin')),
  suspended boolean NOT NULL DEFAULT false,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS warehouse.otp_challenges (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text NOT NULL,
  code_hash text NOT NULL,
  name text NOT NULL,
  role text NOT NULL CHECK (role IN ('buyer','seller')),
  attempts integer NOT NULL DEFAULT 0,
  expires_at timestamptz NOT NULL,
  consumed_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS otp_email_idx ON warehouse.otp_challenges (email, created_at DESC);
CREATE TABLE IF NOT EXISTS warehouse.sessions (
  token_hash text PRIMARY KEY,
  user_id uuid NOT NULL REFERENCES warehouse.users(id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS warehouse.rate_limits (
  key text PRIMARY KEY,
  hits integer NOT NULL DEFAULT 1,
  expires_at timestamptz NOT NULL
);
CREATE TABLE IF NOT EXISTS warehouse.listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  seller_id uuid NOT NULL REFERENCES warehouse.users(id),
  title text NOT NULL CHECK (length(title) BETWEEN 3 AND 100),
  description text NOT NULL CHECK (length(description) BETWEEN 20 AND 5000),
  price_cents integer NOT NULL CHECK (price_cents BETWEEN 0 AND 10000000),
  category text NOT NULL CHECK (category IN ('Furniture','Home & living','Electronics','Clothing','Kids & baby','Books & hobbies','Garden & outdoor','Other')),
  condition text NOT NULL CHECK (condition IN ('New','Like new','Good','Fair')),
  suburb text NOT NULL,
  postcode text NOT NULL CHECK (postcode ~ '^[0-9]{4}$'),
  status text NOT NULL DEFAULT 'pending' CHECK (status IN ('pending','active','reserved','sold','rejected','archived')),
  moderation_note text,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS listings_browse_idx ON warehouse.listings (status, created_at DESC);
CREATE INDEX IF NOT EXISTS listings_seller_idx ON warehouse.listings (seller_id);
CREATE TABLE IF NOT EXISTS warehouse.images (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES warehouse.users(id),
  listing_id uuid REFERENCES warehouse.listings(id) ON DELETE CASCADE,
  data bytea NOT NULL CHECK (octet_length(data) <= 1500000),
  content_type text NOT NULL DEFAULT 'image/webp',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX IF NOT EXISTS images_listing_idx ON warehouse.images (listing_id, created_at);
CREATE TABLE IF NOT EXISTS warehouse.saved_items (
  user_id uuid NOT NULL REFERENCES warehouse.users(id) ON DELETE CASCADE,
  listing_id uuid NOT NULL REFERENCES warehouse.listings(id) ON DELETE CASCADE,
  PRIMARY KEY (user_id, listing_id)
);
CREATE TABLE IF NOT EXISTS warehouse.purchases (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid NOT NULL REFERENCES warehouse.listings(id),
  buyer_id uuid NOT NULL REFERENCES warehouse.users(id),
  seller_id uuid NOT NULL REFERENCES warehouse.users(id),
  price_cents integer NOT NULL CHECK (price_cents >= 0),
  status text NOT NULL DEFAULT 'requested' CHECK (status IN ('requested','confirmed','completed','cancelled')),
  buyer_note text NOT NULL DEFAULT '',
  collection_details text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE UNIQUE INDEX IF NOT EXISTS one_live_purchase ON warehouse.purchases (listing_id) WHERE status IN ('requested','confirmed','completed');
CREATE INDEX IF NOT EXISTS purchases_buyer_idx ON warehouse.purchases (buyer_id);
CREATE INDEX IF NOT EXISTS purchases_seller_idx ON warehouse.purchases (seller_id);
CREATE TABLE IF NOT EXISTS warehouse.notifications (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES warehouse.users(id),
  subject text NOT NULL,
  body text NOT NULL,
  read_at timestamptz,
  emailed_at timestamptz,
  attempts integer NOT NULL DEFAULT 0,
  next_attempt_at timestamptz NOT NULL DEFAULT now(),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE IF NOT EXISTS warehouse.audit_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  actor_id uuid NOT NULL REFERENCES warehouse.users(id),
  action text NOT NULL,
  target_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
-- All access is via authenticated server routes. Never expose this schema through PostgREST.
REVOKE ALL ON SCHEMA warehouse FROM PUBLIC;
REVOKE ALL ON ALL TABLES IN SCHEMA warehouse FROM PUBLIC;
DO $$ DECLARE t text; BEGIN
  FOREACH t IN ARRAY ARRAY['users','otp_challenges','sessions','rate_limits','listings','images','saved_items','purchases','notifications','audit_log'] LOOP
    EXECUTE format('ALTER TABLE warehouse.%I ENABLE ROW LEVEL SECURITY', t);
  END LOOP;
END $$;
