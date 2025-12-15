/*
  # Fix Super Admins Infinite Recursion

  1. Changes
    - Drop existing policies that cause infinite recursion
    - Create new simple policies without self-referencing queries
    - Use direct auth.uid() checks instead of subqueries

  2. Security
    - Maintain proper RLS protection
    - Allow super admins to manage themselves
*/

-- Drop existing policies
DROP POLICY IF EXISTS "Super admins can view all super admins" ON super_admins;
DROP POLICY IF EXISTS "Super admins can manage super admins" ON super_admins;

-- Create new policies without recursion
CREATE POLICY "Allow super admins to read"
  ON super_admins
  FOR SELECT
  TO authenticated
  USING (
    user_id = auth.uid()
    OR
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'is_super_admin' = 'true'
    )
  );

CREATE POLICY "Allow super admins to insert"
  ON super_admins
  FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'is_super_admin' = 'true'
    )
  );

CREATE POLICY "Allow super admins to update"
  ON super_admins
  FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'is_super_admin' = 'true'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'is_super_admin' = 'true'
    )
  );

CREATE POLICY "Allow super admins to delete"
  ON super_admins
  FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM auth.users
      WHERE auth.users.id = auth.uid()
      AND auth.users.raw_user_meta_data->>'is_super_admin' = 'true'
    )
  );
