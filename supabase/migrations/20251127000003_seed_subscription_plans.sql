/*
  # بيانات الخطط والاشتراكات الأولية
  
  هذا الملف يضيف:
  - خطط الاشتراك الأساسية
  - ميزات كل خطة
  - دليل حسابات أساسي
*/

-- ==========================================
-- خطط الاشتراك
-- ==========================================

INSERT INTO subscription_plans (
  plan_name, plan_name_ar, plan_slug, plan_type, description, description_ar,
  billing_period, price, trial_days, max_users, max_invoices_per_month, max_products, max_storage_mb, max_branches,
  features, is_active, is_popular, sort_order
) VALUES
-- خطة تجريبية مجانية
(
  'Free Trial', 'تجريبي مجاني', 'free-trial', 'FREE',
  '14-day free trial with basic features', 'تجربة مجانية لمدة 14 يوم مع الميزات الأساسية',
  'MONTHLY', 0, 14, 2, 50, 100, 500, 1,
  '["pos", "invoices", "products", "customers", "basic_reports"]'::jsonb,
  true, false, 0
),

-- الخطة الأساسية
(
  'Starter', 'المبتدئ', 'starter', 'STARTER',
  'Perfect for small businesses just getting started', 'مثالية للشركات الصغيرة التي تبدأ للتو',
  'MONTHLY', 299, 0, 3, 200, 500, 1000, 1,
  '["pos", "invoices", "products", "customers", "inventory", "basic_reports", "zatca_phase1", "vat_reports", "single_branch"]'::jsonb,
  true, false, 1
),

-- الخطة المحترفة  
(
  'Professional', 'المحترف', 'professional', 'PROFESSIONAL',
  'Advanced features for growing businesses', 'ميزات متقدمة للشركات النامية',
  'MONTHLY', 799, 0, 10, 1000, 2000, 5000, 3,
  '["pos", "invoices", "products", "customers", "inventory", "purchases", "expenses", "accounting", "hr_basic", "advanced_reports", "zatca_phase1", "zatca_phase2", "vat_reports", "multi_branch", "multi_warehouse", "api_access", "email_support"]'::jsonb,
  true, true, 2
),

-- خطة الأعمال
(
  'Business', 'الأعمال', 'business', 'BUSINESS',
  'Complete solution for established businesses', 'حل متكامل للشركات المستقرة',
  'MONTHLY', 1499, 0, 25, 5000, 10000, 20000, 10,
  '["all_professional_features", "advanced_accounting", "hr_full", "payroll", "analytics", "custom_reports", "workflow_automation", "approval_workflows", "audit_trail", "data_export", "priority_support", "phone_support", "training"]'::jsonb,
  true, false, 3
),

-- الخطة المؤسسية
(
  'Enterprise', 'المؤسسات', 'enterprise', 'ENTERPRISE',
  'Tailored solution for large organizations', 'حل مخصص للمؤسسات الكبيرة',
  'MONTHLY', 3999, 0, 999, 99999, 99999, 100000, 999,
  '["unlimited", "custom_development", "dedicated_support", "sla", "advanced_security", "white_label", "multi_company", "consolidated_reporting", "custom_integrations", "on_premise_option"]'::jsonb,
  true, false, 4
)
ON CONFLICT (plan_slug) DO UPDATE SET
  plan_name = EXCLUDED.plan_name,
  price = EXCLUDED.price,
  updated_at = now();

-- ==========================================
-- ميزات الخطط التفصيلية
-- ==========================================

-- إضافة ميزات الخطة التجريبية
WITH free_plan AS (
  SELECT id FROM subscription_plans WHERE plan_slug = 'free-trial'
)
INSERT INTO plan_features (plan_id, feature_key, feature_name, feature_name_ar, feature_value, is_enabled)
SELECT
  (SELECT id FROM free_plan),
  feature_key,
  feature_name,
  feature_name_ar,
  feature_value::jsonb,
  true
FROM (VALUES
  ('max_users', 'Max Users', 'أقصى عدد مستخدمين', '2'),
  ('max_invoices', 'Max Invoices/Month', 'أقصى عدد فواتير شهرياً', '50'),
  ('pos', 'POS System', 'نظام نقاط البيع', 'true'),
  ('invoicing', 'Invoicing', 'الفواتير', 'true'),
  ('zatca_phase1', 'ZATCA Phase 1', 'هيئة الزكاة المرحلة 1', 'true')
) AS t(feature_key, feature_name, feature_name_ar, feature_value)
ON CONFLICT (plan_id, feature_key) DO NOTHING;

-- ميزات الخطة الأساسية
WITH starter_plan AS (
  SELECT id FROM subscription_plans WHERE plan_slug = 'starter'
)
INSERT INTO plan_features (plan_id, feature_key, feature_name, feature_name_ar, feature_value, is_enabled)
SELECT
  (SELECT id FROM starter_plan),
  feature_key,
  feature_name,
  feature_name_ar,
  feature_value::jsonb,
  true
FROM (VALUES
  ('max_users', 'Max Users', 'أقصى عدد مستخدمين', '3'),
  ('max_invoices', 'Max Invoices/Month', 'أقصى عدد فواتير شهرياً', '200'),
  ('max_products', 'Max Products', 'أقصى عدد منتجات', '500'),
  ('pos', 'POS System', 'نظام نقاط البيع', 'true'),
  ('invoicing', 'Invoicing', 'الفواتير', 'true'),
  ('inventory', 'Inventory Management', 'إدارة المخزون', 'true'),
  ('customers', 'Customer Management', 'إدارة العملاء', 'true'),
  ('products', 'Product Management', 'إدارة المنتجات', 'true'),
  ('reports_basic', 'Basic Reports', 'التقارير الأساسية', 'true'),
  ('zatca_phase1', 'ZATCA Phase 1', 'هيئة الزكاة المرحلة 1', 'true'),
  ('vat_reports', 'VAT Reports', 'تقارير الضريبة', 'true'),
  ('email_support', 'Email Support', 'دعم البريد الإلكتروني', 'true')
) AS t(feature_key, feature_name, feature_name_ar, feature_value)
ON CONFLICT (plan_id, feature_key) DO NOTHING;

-- ميزات الخطة المحترفة
WITH pro_plan AS (
  SELECT id FROM subscription_plans WHERE plan_slug = 'professional'
)
INSERT INTO plan_features (plan_id, feature_key, feature_name, feature_name_ar, feature_value, is_enabled)
SELECT
  (SELECT id FROM pro_plan),
  feature_key,
  feature_name,
  feature_name_ar,
  feature_value::jsonb,
  true
FROM (VALUES
  ('max_users', 'Max Users', 'أقصى عدد مستخدمين', '10'),
  ('max_invoices', 'Max Invoices/Month', 'أقصى عدد فواتير شهرياً', '1000'),
  ('max_products', 'Max Products', 'أقصى عدد منتجات', '2000'),
  ('max_branches', 'Max Branches', 'أقصى عدد فروع', '3'),
  ('all_starter_features', 'All Starter Features', 'جميع ميزات الخطة الأساسية', 'true'),
  ('purchases', 'Purchase Management', 'إدارة المشتريات', 'true'),
  ('expenses', 'Expense Tracking', 'تتبع المصروفات', 'true'),
  ('accounting', 'Basic Accounting', 'محاسبة أساسية', 'true'),
  ('hr_basic', 'Basic HR', 'موارد بشرية أساسية', 'true'),
  ('reports_advanced', 'Advanced Reports', 'تقارير متقدمة', 'true'),
  ('analytics', 'Business Analytics', 'تحليلات الأعمال', 'true'),
  ('zatca_phase2', 'ZATCA Phase 2', 'هيئة الزكاة المرحلة 2', 'true'),
  ('multi_branch', 'Multi-Branch Support', 'دعم متعدد الفروع', 'true'),
  ('api_access', 'API Access', 'الوصول لواجهة برمجية', 'true'),
  ('priority_support', 'Priority Support', 'دعم ذو أولوية', 'true')
) AS t(feature_key, feature_name, feature_name_ar, feature_value)
ON CONFLICT (plan_id, feature_key) DO NOTHING;

-- ==========================================
-- دليل حسابات أساسي لكل tenant جديد
-- ==========================================

-- سيتم إنشاء هذه الحسابات تلقائياً لكل tenant جديد
-- هذا مجرد مثال على البنية

COMMENT ON TABLE chart_of_accounts_advanced IS 'دليل حسابات متقدم متوافق مع IFRS/SOCPA - يتم إنشاؤه تلقائياً لكل tenant جديد';
COMMENT ON TABLE journal_entries IS 'نظام القيد المزدوج الكامل مع دعم أنواع متعددة من القيود';
COMMENT ON TABLE subscription_plans IS 'خطط الاشتراك المتاحة للعملاء مع الميزات والأسعار';
COMMENT ON TABLE tenants IS 'جدول العملاء - Multi-tenant architecture';
COMMENT ON TABLE subscriptions IS 'اشتراكات العملاء النشطة مع التتبع والفوترة';

