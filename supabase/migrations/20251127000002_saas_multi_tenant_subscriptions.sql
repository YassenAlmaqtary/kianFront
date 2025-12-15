/*
  # نظام SaaS متعدد العملاء مع إدارة الاشتراكات
  
  ## الميزات:
  - Multi-Tenant Architecture كامل
  - إدارة الاشتراكات والخطط
  - Billing & Invoicing
  - Usage Tracking
  - Feature Flags
  - Trial Periods
  - Payment Processing
  
  ## الجداول:
  
  ### 1. إدارة العملاء (Tenants)
  - `tenants` - معلومات العملاء/الشركات
  - `user_tenants` - ربط المستخدمين بالعملاء
  - `tenant_settings` - إعدادات كل عميل
  
  ### 2. الخطط والاشتراكات
  - `subscription_plans` - خطط الاشتراك
  - `plan_features` - ميزات كل خطة
  - `subscriptions` - اشتراكات العملاء
  - `subscription_usage` - استخدام الموارد
  
  ### 3. الفوترة والدفع
  - `billing_cycles` - دورات الفوترة
  - `invoices_saas` - فواتير الاشتراكات
  - `payments` - سجل المدفوعات
  - `payment_methods` - طرق الدفع
  
  ### 4. المتابعة والتحليلات
  - `usage_metrics` - مقاييس الاستخدام
  - `feature_usage` - استخدام الميزات
  - `audit_trail_tenant` - سجل التدقيق
*/

-- ==========================================
-- 1. إدارة العملاء (Multi-Tenant)
-- ==========================================

CREATE TABLE IF NOT EXISTS tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name text NOT NULL,
  company_name_ar text,
  subdomain text UNIQUE,
  slug text UNIQUE NOT NULL,
  owner_id uuid REFERENCES auth.users(id),
  tenant_type text NOT NULL DEFAULT 'BUSINESS' CHECK (tenant_type IN (
    'TRIAL', 'BUSINESS', 'ENTERPRISE', 'RESELLER'
  )),
  industry text,
  company_size text CHECK (company_size IN (
    'SOLO', 'SMALL', 'MEDIUM', 'LARGE', 'ENTERPRISE'
  )),
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN (
    'TRIAL', 'ACTIVE', 'SUSPENDED', 'CANCELLED', 'EXPIRED'
  )),
  trial_ends_at timestamptz,
  suspended_at timestamptz,
  suspended_reason text,
  vat_number text,
  commercial_registration text,
  address jsonb,
  contact_email text,
  contact_phone text,
  logo_url text,
  timezone text DEFAULT 'Asia/Riyadh',
  locale text DEFAULT 'ar',
  currency text DEFAULT 'SAR',
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  deleted_at timestamptz
);

CREATE TABLE IF NOT EXISTS user_tenants (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  role text NOT NULL DEFAULT 'MEMBER' CHECK (role IN (
    'OWNER', 'ADMIN', 'MANAGER', 'ACCOUNTANT', 'SALES', 'INVENTORY', 'VIEWER', 'MEMBER'
  )),
  permissions jsonb DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  invited_by uuid REFERENCES auth.users(id),
  invited_at timestamptz DEFAULT now(),
  accepted_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, tenant_id)
);

CREATE TABLE IF NOT EXISTS tenant_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE UNIQUE,
  max_users integer DEFAULT 5,
  max_invoices_per_month integer DEFAULT 100,
  max_products integer DEFAULT 500,
  max_storage_mb integer DEFAULT 1000,
  features jsonb DEFAULT '{}'::jsonb,
  integrations jsonb DEFAULT '{}'::jsonb,
  security_settings jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ==========================================
-- 2. خطط الاشتراك
-- ==========================================

CREATE TABLE IF NOT EXISTS subscription_plans (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_name text NOT NULL,
  plan_name_ar text NOT NULL,
  plan_slug text UNIQUE NOT NULL,
  plan_type text NOT NULL CHECK (plan_type IN (
    'FREE', 'STARTER', 'PROFESSIONAL', 'BUSINESS', 'ENTERPRISE', 'CUSTOM'
  )),
  description text,
  description_ar text,
  billing_period text NOT NULL CHECK (billing_period IN (
    'MONTHLY', 'QUARTERLY', 'YEARLY', 'LIFETIME'
  )),
  price decimal(10,2) NOT NULL DEFAULT 0,
  currency text DEFAULT 'SAR',
  trial_days integer DEFAULT 0,
  max_users integer DEFAULT 1,
  max_invoices_per_month integer DEFAULT 50,
  max_products integer DEFAULT 100,
  max_storage_mb integer DEFAULT 500,
  max_branches integer DEFAULT 1,
  features jsonb NOT NULL DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  is_popular boolean DEFAULT false,
  sort_order integer DEFAULT 0,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS plan_features (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id uuid NOT NULL REFERENCES subscription_plans(id) ON DELETE CASCADE,
  feature_key text NOT NULL,
  feature_name text NOT NULL,
  feature_name_ar text NOT NULL,
  feature_value jsonb,
  is_enabled boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  UNIQUE(plan_id, feature_key)
);

-- ==========================================
-- 3. الاشتراكات
-- ==========================================

CREATE TABLE IF NOT EXISTS subscriptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  plan_id uuid NOT NULL REFERENCES subscription_plans(id),
  status text NOT NULL DEFAULT 'ACTIVE' CHECK (status IN (
    'TRIALING', 'ACTIVE', 'PAST_DUE', 'CANCELLED', 'EXPIRED', 'PAUSED'
  )),
  current_period_start date NOT NULL,
  current_period_end date NOT NULL,
  trial_start date,
  trial_end date,
  cancelled_at timestamptz,
  cancellation_reason text,
  pause_starts_at timestamptz,
  pause_ends_at timestamptz,
  auto_renew boolean DEFAULT true,
  pricing_override decimal(10,2),
  discount_percent decimal(5,2) DEFAULT 0,
  discount_amount decimal(10,2) DEFAULT 0,
  coupon_code text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subscription_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id uuid NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  metric_name text NOT NULL,
  metric_value integer NOT NULL DEFAULT 0,
  limit_value integer NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  exceeded boolean GENERATED ALWAYS AS (metric_value > limit_value) STORED,
  last_updated timestamptz DEFAULT now(),
  UNIQUE(subscription_id, metric_name, period_start)
);

-- ==========================================
-- 4. دورات الفوترة
-- ==========================================

CREATE TABLE IF NOT EXISTS billing_cycles (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  subscription_id uuid NOT NULL REFERENCES subscriptions(id) ON DELETE CASCADE,
  cycle_number integer NOT NULL,
  period_start date NOT NULL,
  period_end date NOT NULL,
  amount_due decimal(10,2) NOT NULL,
  amount_paid decimal(10,2) DEFAULT 0,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN (
    'PENDING', 'PAID', 'OVERDUE', 'FAILED', 'WAIVED'
  )),
  due_date date NOT NULL,
  invoice_id uuid,
  payment_id uuid,
  created_at timestamptz DEFAULT now(),
  UNIQUE(subscription_id, cycle_number)
);

-- ==========================================
-- 5. فواتير SaaS
-- ==========================================

CREATE TABLE IF NOT EXISTS invoices_saas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_number text UNIQUE NOT NULL,
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  subscription_id uuid REFERENCES subscriptions(id),
  billing_cycle_id uuid REFERENCES billing_cycles(id),
  invoice_date date NOT NULL,
  due_date date NOT NULL,
  subtotal decimal(10,2) NOT NULL,
  tax_rate decimal(5,2) DEFAULT 15.00,
  tax_amount decimal(10,2) NOT NULL,
  discount_amount decimal(10,2) DEFAULT 0,
  total_amount decimal(10,2) NOT NULL,
  amount_paid decimal(10,2) DEFAULT 0,
  amount_due decimal(10,2) GENERATED ALWAYS AS (total_amount - amount_paid) STORED,
  status text NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
    'DRAFT', 'SENT', 'PAID', 'PARTIAL', 'OVERDUE', 'CANCELLED', 'REFUNDED'
  )),
  paid_at timestamptz,
  cancelled_at timestamptz,
  notes text,
  pdf_url text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS invoice_line_items_saas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid NOT NULL REFERENCES invoices_saas(id) ON DELETE CASCADE,
  line_number integer NOT NULL,
  description text NOT NULL,
  description_ar text,
  quantity decimal(10,2) DEFAULT 1,
  unit_price decimal(10,2) NOT NULL,
  amount decimal(10,2) NOT NULL,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  UNIQUE(invoice_id, line_number)
);

-- ==========================================
-- 6. المدفوعات
-- ==========================================

CREATE TABLE IF NOT EXISTS payments (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  invoice_id uuid REFERENCES invoices_saas(id),
  payment_number text UNIQUE NOT NULL,
  payment_date date NOT NULL,
  amount decimal(10,2) NOT NULL,
  currency text DEFAULT 'SAR',
  payment_method text NOT NULL CHECK (payment_method IN (
    'CREDIT_CARD', 'BANK_TRANSFER', 'CASH', 'MADA', 'APPLE_PAY', 'STCPAY', 'OTHER'
  )),
  payment_method_id uuid,
  transaction_id text,
  status text NOT NULL DEFAULT 'PENDING' CHECK (status IN (
    'PENDING', 'COMPLETED', 'FAILED', 'REFUNDED', 'CANCELLED'
  )),
  processor text CHECK (processor IN (
    'STRIPE', 'PAYPAL', 'MOYASAR', 'HYPERPAY', 'TAP', 'MANUAL'
  )),
  processor_transaction_id text,
  receipt_url text,
  notes text,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

CREATE TABLE IF NOT EXISTS payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  method_type text NOT NULL CHECK (method_type IN (
    'CREDIT_CARD', 'BANK_ACCOUNT', 'DIGITAL_WALLET'
  )),
  is_default boolean DEFAULT false,
  card_brand text,
  card_last4 text,
  card_exp_month integer,
  card_exp_year integer,
  bank_name text,
  account_last4 text,
  billing_details jsonb,
  processor text,
  processor_payment_method_id text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- ==========================================
-- 7. مقاييس الاستخدام
-- ==========================================

CREATE TABLE IF NOT EXISTS usage_metrics (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  metric_date date NOT NULL,
  active_users integer DEFAULT 0,
  total_invoices integer DEFAULT 0,
  total_products integer DEFAULT 0,
  storage_used_mb integer DEFAULT 0,
  api_calls integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, metric_date)
);

CREATE TABLE IF NOT EXISTS feature_usage (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL REFERENCES tenants(id) ON DELETE CASCADE,
  feature_key text NOT NULL,
  usage_count integer DEFAULT 1,
  last_used_at timestamptz DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, feature_key, DATE(last_used_at))
);

-- ==========================================
-- Indexes للأداء
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_tenants_status ON tenants(status);
CREATE INDEX IF NOT EXISTS idx_tenants_slug ON tenants(slug);
CREATE INDEX IF NOT EXISTS idx_tenants_owner ON tenants(owner_id);

CREATE INDEX IF NOT EXISTS idx_user_tenants_user ON user_tenants(user_id);
CREATE INDEX IF NOT EXISTS idx_user_tenants_tenant ON user_tenants(tenant_id);

CREATE INDEX IF NOT EXISTS idx_subscriptions_tenant ON subscriptions(tenant_id);
CREATE INDEX IF NOT EXISTS idx_subscriptions_status ON subscriptions(status);
CREATE INDEX IF NOT EXISTS idx_subscriptions_plan ON subscriptions(plan_id);

CREATE INDEX IF NOT EXISTS idx_invoices_saas_tenant ON invoices_saas(tenant_id);
CREATE INDEX IF NOT EXISTS idx_invoices_saas_status ON invoices_saas(status);
CREATE INDEX IF NOT EXISTS idx_invoices_saas_date ON invoices_saas(invoice_date);

CREATE INDEX IF NOT EXISTS idx_payments_tenant ON payments(tenant_id);
CREATE INDEX IF NOT EXISTS idx_payments_invoice ON payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payments_status ON payments(status);

CREATE INDEX IF NOT EXISTS idx_usage_metrics_tenant_date ON usage_metrics(tenant_id, metric_date);

-- ==========================================
-- RLS Policies
-- ==========================================

ALTER TABLE tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_tenants ENABLE ROW LEVEL SECURITY;
ALTER TABLE tenant_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_plans ENABLE ROW LEVEL SECURITY;
ALTER TABLE plan_features ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscriptions ENABLE ROW LEVEL SECURITY;
ALTER TABLE subscription_usage ENABLE ROW LEVEL SECURITY;
ALTER TABLE billing_cycles ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoices_saas ENABLE ROW LEVEL SECURITY;
ALTER TABLE invoice_line_items_saas ENABLE ROW LEVEL SECURITY;
ALTER TABLE payments ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE usage_metrics ENABLE ROW LEVEL SECURITY;
ALTER TABLE feature_usage ENABLE ROW LEVEL SECURITY;

-- Policies for tenants
CREATE POLICY "Users can view their tenants"
  ON tenants FOR SELECT
  TO authenticated
  USING (
    id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid())
  );

CREATE POLICY "Owners can update their tenant"
  ON tenants FOR UPDATE
  TO authenticated
  USING (owner_id = auth.uid())
  WITH CHECK (owner_id = auth.uid());

-- Policies for subscriptions
CREATE POLICY "Users can view their tenant's subscription"
  ON subscriptions FOR SELECT
  TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()));

-- Policies for subscription_plans (public read)
CREATE POLICY "Anyone can view active plans"
  ON subscription_plans FOR SELECT
  TO authenticated
  USING (is_active = true);

-- Policies for invoices_saas
CREATE POLICY "Users can view their tenant's invoices"
  ON invoices_saas FOR SELECT
  TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()));

-- Policies for payments
CREATE POLICY "Users can view their tenant's payments"
  ON payments FOR SELECT
  TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()));

-- ==========================================
-- Functions
-- ==========================================

-- دالة لإنشاء tenant جديد
CREATE OR REPLACE FUNCTION create_new_tenant(
  p_company_name text,
  p_owner_id uuid,
  p_plan_id uuid DEFAULT NULL
)
RETURNS uuid AS $$
DECLARE
  v_tenant_id uuid;
  v_slug text;
  v_subscription_id uuid;
BEGIN
  -- Generate slug
  v_slug := lower(regexp_replace(p_company_name, '[^a-zA-Z0-9]', '-', 'g'));
  
  -- Create tenant
  INSERT INTO tenants (
    company_name, slug, owner_id, status
  ) VALUES (
    p_company_name, v_slug, p_owner_id, 'TRIAL'
  ) RETURNING id INTO v_tenant_id;
  
  -- Create tenant settings
  INSERT INTO tenant_settings (tenant_id)
  VALUES (v_tenant_id);
  
  -- Add owner to user_tenants
  INSERT INTO user_tenants (user_id, tenant_id, role)
  VALUES (p_owner_id, v_tenant_id, 'OWNER');
  
  -- Create subscription if plan provided
  IF p_plan_id IS NOT NULL THEN
    INSERT INTO subscriptions (
      tenant_id, plan_id, status,
      current_period_start, current_period_end,
      trial_start, trial_end
    ) VALUES (
      v_tenant_id, p_plan_id, 'TRIALING',
      CURRENT_DATE, CURRENT_DATE + INTERVAL '30 days',
      CURRENT_DATE, CURRENT_DATE + INTERVAL '14 days'
    ) RETURNING id INTO v_subscription_id;
  END IF;
  
  RETURN v_tenant_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- دالة لتتبع الاستخدام
CREATE OR REPLACE FUNCTION track_usage(
  p_tenant_id uuid,
  p_metric_name text,
  p_increment integer DEFAULT 1
)
RETURNS void AS $$
DECLARE
  v_subscription_id uuid;
  v_limit integer;
BEGIN
  -- Get active subscription
  SELECT id INTO v_subscription_id
  FROM subscriptions
  WHERE tenant_id = p_tenant_id AND status IN ('ACTIVE', 'TRIALING')
  ORDER BY created_at DESC LIMIT 1;
  
  IF v_subscription_id IS NULL THEN
    RETURN;
  END IF;
  
  -- Update or insert usage
  INSERT INTO subscription_usage (
    subscription_id, tenant_id, metric_name, metric_value,
    limit_value, period_start, period_end
  )
  SELECT 
    v_subscription_id, p_tenant_id, p_metric_name, p_increment,
    CASE p_metric_name
      WHEN 'users' THEN (SELECT max_users FROM subscription_plans sp JOIN subscriptions s ON s.plan_id = sp.id WHERE s.id = v_subscription_id)
      WHEN 'invoices' THEN (SELECT max_invoices_per_month FROM subscription_plans sp JOIN subscriptions s ON s.plan_id = sp.id WHERE s.id = v_subscription_id)
      WHEN 'products' THEN (SELECT max_products FROM subscription_plans sp JOIN subscriptions s ON s.plan_id = sp.id WHERE s.id = v_subscription_id)
      ELSE 999999
    END,
    date_trunc('month', CURRENT_DATE)::date,
    (date_trunc('month', CURRENT_DATE) + INTERVAL '1 month - 1 day')::date
  ON CONFLICT (subscription_id, metric_name, period_start)
  DO UPDATE SET 
    metric_value = subscription_usage.metric_value + p_increment,
    last_updated = now();
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- Triggers
-- ==========================================

CREATE OR REPLACE FUNCTION update_tenant_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_tenants_updated_at
BEFORE UPDATE ON tenants
FOR EACH ROW
EXECUTE FUNCTION update_tenant_updated_at();

CREATE TRIGGER trigger_update_subscriptions_updated_at
BEFORE UPDATE ON subscriptions
FOR EACH ROW
EXECUTE FUNCTION update_tenant_updated_at();
