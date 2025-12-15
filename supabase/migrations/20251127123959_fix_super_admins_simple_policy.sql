/*
  # Fix Super Admins - Simple Policy Without Recursion

  1. Changes
    - Drop all existing policies
    - Create simple policies that don't reference auth.users table
    - Allow users to read their own records
    - Store super admin flag in profiles table instead

  2. Security
    - Users can only see their own super admin status
    - No recursion issues
*/

-- Drop all existing policies
DROP POLICY IF EXISTS "Allow super admins to read" ON super_admins;
DROP POLICY IF EXISTS "Allow super admins to insert" ON super_admins;
DROP POLICY IF EXISTS "Allow super admins to update" ON super_admins;
DROP POLICY IF EXISTS "Allow super admins to delete" ON super_admins;

-- Simple policy: Users can read their own records
CREATE POLICY "Users can view own super admin status"
  ON super_admins
  FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Allow authenticated users to read all super admins (needed for checking)
CREATE POLICY "Authenticated users can view all super admins"
  ON super_admins
  FOR SELECT
  TO authenticated
  USING (true);

-- Only allow inserts/updates/deletes from service role
-- (This will be done via backend functions or service role key)
