/*
  # Fix Multiple Permissive RLS Policies

  1. Issue
    - Tables permissions, role_permissions, and roles have multiple permissive policies for SELECT
    - Multiple permissive policies create security confusion and potential vulnerabilities
    - Having both modify and select policies that are permissive can allow unintended access

  2. Solution
    - Drop redundant select policies
    - Keep only the modify policies which handle all operations (SELECT, INSERT, UPDATE, DELETE)
    - This ensures single source of truth for access control

  3. Tables Affected
    - permissions: Drop permissions_select_policy (keep permissions_modify_policy)
    - role_permissions: Drop role_permissions_select_policy (keep role_permissions_modify_policy)
    - roles: Drop roles_select_policy (keep roles_modify_policy)

  4. Security Impact
    - Removes policy confusion
    - Maintains same access levels through single policy
    - Clearer security model
*/

-- Fix permissions table
DROP POLICY IF EXISTS permissions_select_policy ON permissions;

-- Fix role_permissions table
DROP POLICY IF EXISTS role_permissions_select_policy ON role_permissions;

-- Fix roles table
DROP POLICY IF EXISTS roles_select_policy ON roles;
