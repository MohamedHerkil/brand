-- ============================================
-- HERABELLA — Security Fixes
-- Run this in Supabase SQL Editor
-- ============================================

-- 1. Create admins table for DB-level access control
CREATE TABLE IF NOT EXISTS admins (
  user_id UUID REFERENCES auth.users(id) PRIMARY KEY,
  email TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Insert admin accounts
INSERT INTO admins (user_id, email)
SELECT id, email FROM auth.users WHERE email = 'alexesdev02@gmail.com'
ON CONFLICT (user_id) DO NOTHING;

INSERT INTO admins (user_id, email)
SELECT id, email FROM auth.users WHERE email = 'divabar11@gmail.com'
ON CONFLICT (user_id) DO NOTHING;

-- Enable RLS on admins table
ALTER TABLE admins ENABLE ROW LEVEL SECURITY;

-- Only admins can read the admins table
CREATE POLICY "Admins can read admins"
  ON admins FOR SELECT
  TO authenticated
  USING (auth.uid() IN (SELECT user_id FROM admins));

-- 2. Fix orders RLS — replace JS-only check with DB-level admin check
DROP POLICY IF EXISTS "Anyone can insert orders" ON orders;
DROP POLICY IF EXISTS "Authenticated users can read orders" ON orders;
DROP POLICY IF EXISTS "Authenticated users can update orders" ON orders;

-- Anyone can place an order (anon + authenticated)
CREATE POLICY "Anyone can insert orders"
  ON orders FOR INSERT
  WITH CHECK (true);

-- Only admins can read orders
CREATE POLICY "Only admins can read orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() IN (SELECT user_id FROM admins));

-- Only admins can update orders
CREATE POLICY "Only admins can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.uid() IN (SELECT user_id FROM admins))
  WITH CHECK (auth.uid() IN (SELECT user_id FROM admins));

-- Only admins can delete orders
CREATE POLICY "Only admins can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (auth.uid() IN (SELECT user_id FROM admins));

-- 3. Status constraint — prevent arbitrary status values
ALTER TABLE orders DROP CONSTRAINT IF EXISTS valid_status;
ALTER TABLE orders ADD CONSTRAINT valid_status
  CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled'));

-- 4. Add price verification column (for future server-side validation)
ALTER TABLE orders ADD COLUMN IF NOT EXISTS price_verified BOOLEAN DEFAULT false;
