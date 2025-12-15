/*
  # Super Admin Multi-Tenant Management System

  1. New Tables
    - `tenants`
      - Stores customer/company information
      - Each tenant represents a customer using the system
      - Tracks subscription status, limits, and settings
    
    - `tenant_subscriptions`
      - Manages subscription plans and billing
      - Tracks subscription start/end dates
      - Handles usage limits and features
    
    - `tenant_users`
      - Maps users to their tenants
      - Tracks user roles within each tenant
      - Enables multi-tenant user management
    
    - `super_admins`
      - Dedicated table for super admin users
      - Full system access and control
      - Can manage all tenants and settings
    
    - `tenant_usage_stats`
      - Tracks daily usage metrics per tenant
      - Monitors invoices, users, storage, etc.
      - Enables billing and analytics
    
    - `system_settings`
      - Global system configuration
      - Managed by super admins only
      - Controls system-wide features

  2. Security
    - Enable RLS on all tables
    - Super admins have full access to everything
    - Tenants can only access their own data
    - Strict isolation between tenant data
    
  3. Features
    - Multi-tenant data isolation
    - Subscription management
    - Usage tracking and limits
    - Billing integration ready
    - Comprehensive tenant analytics
*/

-- Create tenants table (customers/companies)
CREATE TABLE IF NOT EXISTS tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  name_ar text,
  company_name text NOT NULL,
  company_name_ar text,
  tax_number text,
  email text UNIQUE NOT NULL,
  phone text,
  address text,
  city text,
  country text DEFAULT 'Saudi Arabia',
  logo_url text,
  status text DEFAULT 'active' CHECK (status IN ('active', 'suspended', 'trial', 'expired', 'cancelled')),
  subscription_plan text DEFAULT 'trial' CHECK (subscription_plan IN ('trial', 'basic', 'professional', 'enterprise', 'custom')),
  max_users integer DEFAULT 5,
  max_branches integer DEFAULT 1,
  max_invoices_per_month integer DEFAULT 100,
  storage_limit_mb integer DEFAULT 1000,
  features jsonb DEFAULT '{"pos": true, "inventory": true, "accounting": true, "hr": false, "reports": true}'::jsonb,
  subscription_start_date timestamptz DEFAULT now(),
  subscription_end_date timestamptz,
  trial_end_date timestamptz,
  last_payment_date timestamptz,
  next_billing_date timestamptz,
  monthly_price decimal(10,2) DEFAULT 0,
  currency text DEFAULT 'SAR',
  notes text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id),
  metadata jsonb DEFAULT '{}'::jsonb
);

-- Create super admins table
CREATE TABLE IF NOT EXISTS super_admins (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid UNIQUE NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  full_name text NOT NULL,
  email text UNIQUE NOT NULL,
  phone text,
  permissions jsonb DEFAULT '{"manage_tenants": true, "manage_subscriptions": true, "manage_users": true, "view_analytics": true, "system_settings": true}'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  last_login timestamptz
);

-- Create tenant users mapping table
CREATE TABLE IF NOT EXISTS tenant_users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('admin', 'accountant', 'cashier', 'salesperson', 'manager')),
  is_primary boolean DEFAULT false,
  status text DEFAULT 'active' CHECK (status IN ('active', 'inactive', 'suspended')),
  permissions jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, user_id)
);

-- Create tenant subscriptions history
CREATE TABLE IF NOT EXISTS tenant_subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  plan_name text NOT NULL,
  start_date timestamptz NOT NULL,
  end_date timestamptz,
  price decimal(10,2) NOT NULL,
  currency text DEFAULT 'SAR',
  status text DEFAULT 'active' CHECK (status IN ('active', 'expired', 'cancelled', 'pending')),
  payment_method text,
  transaction_id text,
  invoice_number text,
  features jsonb,
  notes text,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Create tenant usage statistics
CREATE TABLE IF NOT EXISTS tenant_usage_stats (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  date date NOT NULL DEFAULT CURRENT_DATE,
  total_users integer DEFAULT 0,
  total_invoices integer DEFAULT 0,
  total_products integer DEFAULT 0,
  total_customers integer DEFAULT 0,
  total_sales_amount decimal(15,2) DEFAULT 0,
  storage_used_mb decimal(10,2) DEFAULT 0,
  api_calls integer DEFAULT 0,
  active_sessions integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, date)
);

-- Create system settings table
CREATE TABLE IF NOT EXISTS system_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  setting_key text UNIQUE NOT NULL,
  setting_value jsonb NOT NULL,
  description text,
  category text,
  is_public boolean DEFAULT false,
  updated_at timestamptz DEFAULT now(),
  updated_by uuid REFERENCES auth.users(id)
);

-- Create indexes for performance
CREATE INDEX IF NOT EXISTS idx_tenants_status ON tenants(status);
CREATE INDEX IF NOT EXISTS idx_tenants_subscription_plan ON tenants(subscription_plan);
CREATE INDEX IF NOT EXISTS idx_tenants_email ON tenants(email);
CREATE INDEX IF NOT EXISTS idx_tenant_users_tenant_id ON tenant_users(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_users_user_id ON tenant_users(user_id);
CREATE INDEX IF NOT EXISTS idx_tenant_subscriptions_tenant_id ON tenant_subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_usage_stats_tenant_id ON tenant_usage_stats(tenant_id);
CREATE INDEX IF NOT EXISTS idx_tenant_usage_stats_date ON tenant_usage_stats(date);
CREATE INDEX IF NOT EXISTS idx_super_admins_user_id ON super_admins(user_id);

-- Enable Row Level Security
ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE super_admins ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_users ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_usage_stats ENABLE ROW LEVEL SECURITY;
ALTER TABLE system_settings ENABLE ROW LEVEL SECURITY;

-- Super Admin Policies (full access to everything)
CREATE POLICY "Super admins can view all tenants"
  ON tenants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Super admins can insert tenants"
  ON tenants FOR INSERT
  TO authenticated
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Super admins can update tenants"
  ON tenants FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Super admins can delete tenants"
  ON tenants FOR DELETE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

-- Tenant admin policies (can view their own tenant)
CREATE POLICY "Tenant admins can view own tenant"
  ON tenants FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM tenant_users
      WHERE tenant_users.tenant_id = tenants.id
      AND tenant_users.user_id = auth.uid()
      AND tenant_users.role = 'admin'
      AND tenant_users.status = 'active'
    )
  );

CREATE POLICY "Tenant admins can update own tenant"
  ON tenants FOR UPDATE
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM tenant_users
      WHERE tenant_users.tenant_id = tenants.id
      AND tenant_users.user_id = auth.uid()
      AND tenant_users.role = 'admin'
      AND tenant_users.status = 'active'
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM tenant_users
      WHERE tenant_users.tenant_id = tenants.id
      AND tenant_users.user_id = auth.uid()
      AND tenant_users.role = 'admin'
      AND tenant_users.status = 'active'
    )
  );

-- Super Admins table policies
CREATE POLICY "Super admins can view all super admins"
  ON super_admins FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins sa
      WHERE sa.user_id = auth.uid()
      AND sa.is_active = true
    )
  );

CREATE POLICY "Super admins can manage super admins"
  ON super_admins FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins sa
      WHERE sa.user_id = auth.uid()
      AND sa.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM super_admins sa
      WHERE sa.user_id = auth.uid()
      AND sa.is_active = true
    )
  );

-- Tenant Users policies
CREATE POLICY "Super admins can view all tenant users"
  ON tenant_users FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Super admins can manage all tenant users"
  ON tenant_users FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Tenant admins can view own tenant users"
  ON tenant_users FOR SELECT
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_users
      WHERE user_id = auth.uid()
      AND role = 'admin'
      AND status = 'active'
    )
  );

CREATE POLICY "Users can view own tenant user record"
  ON tenant_users FOR SELECT
  TO authenticated
  USING (user_id = auth.uid());

-- Tenant Subscriptions policies
CREATE POLICY "Super admins can view all subscriptions"
  ON tenant_subscriptions FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Super admins can manage all subscriptions"
  ON tenant_subscriptions FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Tenant admins can view own subscriptions"
  ON tenant_subscriptions FOR SELECT
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_users
      WHERE user_id = auth.uid()
      AND role = 'admin'
      AND status = 'active'
    )
  );

-- Tenant Usage Stats policies
CREATE POLICY "Super admins can view all usage stats"
  ON tenant_usage_stats FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Super admins can manage all usage stats"
  ON tenant_usage_stats FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Tenant admins can view own usage stats"
  ON tenant_usage_stats FOR SELECT
  TO authenticated
  USING (
    tenant_id IN (
      SELECT tenant_id FROM tenant_users
      WHERE user_id = auth.uid()
      AND role = 'admin'
      AND status = 'active'
    )
  );

-- System Settings policies
CREATE POLICY "Super admins can view all settings"
  ON system_settings FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Super admins can manage all settings"
  ON system_settings FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM super_admins
      WHERE super_admins.user_id = auth.uid()
      AND super_admins.is_active = true
    )
  );

CREATE POLICY "Users can view public settings"
  ON system_settings FOR SELECT
  TO authenticated
  USING (is_public = true);

-- Create function to check if user is super admin
CREATE OR REPLACE FUNCTION is_super_admin(user_id_param uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN EXISTS (
    SELECT 1 FROM super_admins
    WHERE user_id = user_id_param
    AND is_active = true
  );
END;
$$;

-- Create function to get user's tenant
CREATE OR REPLACE FUNCTION get_user_tenant()
RETURNS uuid
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  tenant_id_result uuid;
BEGIN
  SELECT tenant_id INTO tenant_id_result
  FROM tenant_users
  WHERE user_id = auth.uid()
  AND status = 'active'
  LIMIT 1;
  
  RETURN tenant_id_result;
END;
$$;

-- Create function to update tenant usage stats
CREATE OR REPLACE FUNCTION update_tenant_usage_stats(
  tenant_id_param uuid,
  stat_type text,
  increment_value integer DEFAULT 1
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO tenant_usage_stats (
    tenant_id,
    date,
    total_users,
    total_invoices,
    total_products,
    total_customers
  )
  VALUES (
    tenant_id_param,
    CURRENT_DATE,
    CASE WHEN stat_type = 'users' THEN increment_value ELSE 0 END,
    CASE WHEN stat_type = 'invoices' THEN increment_value ELSE 0 END,
    CASE WHEN stat_type = 'products' THEN increment_value ELSE 0 END,
    CASE WHEN stat_type = 'customers' THEN increment_value ELSE 0 END
  )
  ON CONFLICT (tenant_id, date)
  DO UPDATE SET
    total_users = CASE WHEN stat_type = 'users' THEN tenant_usage_stats.total_users + increment_value ELSE tenant_usage_stats.total_users END,
    total_invoices = CASE WHEN stat_type = 'invoices' THEN tenant_usage_stats.total_invoices + increment_value ELSE tenant_usage_stats.total_invoices END,
    total_products = CASE WHEN stat_type = 'products' THEN tenant_usage_stats.total_products + increment_value ELSE tenant_usage_stats.total_products END,
    total_customers = CASE WHEN stat_type = 'customers' THEN tenant_usage_stats.total_customers + increment_value ELSE tenant_usage_stats.total_customers END;
END;
$$;

-- Create updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- Add triggers for updated_at
DROP TRIGGER IF EXISTS update_tenants_updated_at ON tenants;
CREATE TRIGGER update_tenants_updated_at
  BEFORE UPDATE ON tenants
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_tenant_users_updated_at ON tenant_users;
CREATE TRIGGER update_tenant_users_updated_at
  BEFORE UPDATE ON tenant_users
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- Insert default system settings
INSERT INTO system_settings (setting_key, setting_value, description, category, is_public)
VALUES
  ('system_name', '{"en": "KAYAN ERP", "ar": "نظام كيان"}'::jsonb, 'System name in multiple languages', 'general', true),
  ('trial_period_days', '30'::jsonb, 'Default trial period in days', 'subscription', false),
  ('default_currency', '"SAR"'::jsonb, 'Default system currency', 'general', true),
  ('max_login_attempts', '5'::jsonb, 'Maximum login attempts before lockout', 'security', false),
  ('session_timeout_minutes', '120'::jsonb, 'Session timeout in minutes', 'security', false)
ON CONFLICT (setting_key) DO NOTHING;