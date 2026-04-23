-- Fix: drop existing policies before recreating
DROP POLICY IF EXISTS "Admins can read admins" ON admins;

-- Insert second admin
INSERT INTO admins (user_id, email)
SELECT id, email FROM auth.users WHERE email = 'divabar11@gmail.com'
ON CONFLICT (user_id) DO NOTHING;

-- Recreate admins policy
CREATE POLICY "Admins can read admins"
  ON admins FOR SELECT
  TO authenticated
  USING (auth.uid() IN (SELECT user_id FROM admins));

-- Fix orders policies
DROP POLICY IF EXISTS "Anyone can insert orders" ON orders;
DROP POLICY IF EXISTS "Only admins can read orders" ON orders;
DROP POLICY IF EXISTS "Only admins can update orders" ON orders;
DROP POLICY IF EXISTS "Only admins can delete orders" ON orders;

CREATE POLICY "Anyone can insert orders"
  ON orders FOR INSERT
  WITH CHECK (true);

CREATE POLICY "Only admins can read orders"
  ON orders FOR SELECT
  TO authenticated
  USING (auth.uid() IN (SELECT user_id FROM admins));

CREATE POLICY "Only admins can update orders"
  ON orders FOR UPDATE
  TO authenticated
  USING (auth.uid() IN (SELECT user_id FROM admins))
  WITH CHECK (auth.uid() IN (SELECT user_id FROM admins));

CREATE POLICY "Only admins can delete orders"
  ON orders FOR DELETE
  TO authenticated
  USING (auth.uid() IN (SELECT user_id FROM admins));

-- Status constraint
ALTER TABLE orders DROP CONSTRAINT IF EXISTS valid_status;
ALTER TABLE orders ADD CONSTRAINT valid_status
  CHECK (status IN ('pending', 'confirmed', 'shipped', 'delivered', 'cancelled'));

-- Price verification column
ALTER TABLE orders ADD COLUMN IF NOT EXISTS price_verified BOOLEAN DEFAULT false;
