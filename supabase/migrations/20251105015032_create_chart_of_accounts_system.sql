/*
  # إنشاء نظام الشجرة المحاسبية الشامل

  ## الجداول الجديدة
  
  ### 1. `account_types` - أنواع الحسابات الرئيسية
    - `id` (uuid, primary key)
    - `name_ar` (text) - الاسم بالعربية
    - `name_en` (text) - الاسم بالإنجليزية
    - `code` (text) - رمز نوع الحساب
    - `nature` (text) - طبيعة الحساب (debit/credit)
    - `description` (text)
    - `created_at` (timestamp)

  ### 2. `chart_of_accounts` - الشجرة المحاسبية
    - `id` (uuid, primary key)
    - `account_code` (text, unique) - رقم الحساب
    - `account_name_ar` (text) - اسم الحساب بالعربية
    - `account_name_en` (text) - اسم الحساب بالإنجليزية
    - `account_type_id` (uuid) - نوع الحساب
    - `parent_account_id` (uuid, nullable) - الحساب الأب
    - `level` (integer) - مستوى الحساب في الشجرة
    - `is_main_account` (boolean) - هل حساب رئيسي
    - `is_active` (boolean) - هل نشط
    - `balance` (decimal) - الرصيد الحالي
    - `description` (text)
    - `created_at` (timestamp)
    - `updated_at` (timestamp)

  ### 3. `journal_entries` - القيود المحاسبية
    - `id` (uuid, primary key)
    - `entry_number` (text, unique) - رقم القيد
    - `entry_date` (date) - تاريخ القيد
    - `description` (text) - وصف القيد
    - `reference` (text) - المرجع
    - `created_by` (uuid) - المستخدم
    - `status` (text) - الحالة (draft/posted/cancelled)
    - `created_at` (timestamp)
    - `posted_at` (timestamp)

  ### 4. `journal_entry_lines` - سطور القيود
    - `id` (uuid, primary key)
    - `journal_entry_id` (uuid) - القيد
    - `account_id` (uuid) - الحساب
    - `debit` (decimal) - مدين
    - `credit` (decimal) - دائن
    - `description` (text)
    - `created_at` (timestamp)

  ## الأمان
    - تفعيل RLS على جميع الجداول
    - سياسات وصول للمستخدمين المصرح لهم فقط
*/

-- 1. جدول أنواع الحسابات
CREATE TABLE IF NOT EXISTS account_types (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name_ar text NOT NULL,
  name_en text NOT NULL,
  code text UNIQUE NOT NULL,
  nature text NOT NULL CHECK (nature IN ('debit', 'credit')),
  description text,
  created_at timestamptz DEFAULT now()
);

-- 2. جدول الشجرة المحاسبية
CREATE TABLE IF NOT EXISTS chart_of_accounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  account_code text UNIQUE NOT NULL,
  account_name_ar text NOT NULL,
  account_name_en text NOT NULL,
  account_type_id uuid REFERENCES account_types(id),
  parent_account_id uuid REFERENCES chart_of_accounts(id),
  level integer DEFAULT 1 CHECK (level > 0 AND level <= 5),
  is_main_account boolean DEFAULT false,
  is_active boolean DEFAULT true,
  balance decimal(15,2) DEFAULT 0,
  description text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3. جدول القيود المحاسبية
CREATE TABLE IF NOT EXISTS journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_number text UNIQUE NOT NULL,
  entry_date date NOT NULL DEFAULT CURRENT_DATE,
  description text NOT NULL,
  reference text,
  created_by uuid REFERENCES auth.users(id),
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'posted', 'cancelled')),
  created_at timestamptz DEFAULT now(),
  posted_at timestamptz
);

-- 4. جدول سطور القيود
CREATE TABLE IF NOT EXISTS journal_entry_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id uuid REFERENCES journal_entries(id) ON DELETE CASCADE,
  account_id uuid REFERENCES chart_of_accounts(id),
  debit decimal(15,2) DEFAULT 0 CHECK (debit >= 0),
  credit decimal(15,2) DEFAULT 0 CHECK (credit >= 0),
  description text,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT debit_or_credit CHECK (
    (debit > 0 AND credit = 0) OR (credit > 0 AND debit = 0)
  )
);

-- إنشاء فهارس للأداء
CREATE INDEX IF NOT EXISTS idx_coa_parent ON chart_of_accounts(parent_account_id);
CREATE INDEX IF NOT EXISTS idx_coa_type ON chart_of_accounts(account_type_id);
CREATE INDEX IF NOT EXISTS idx_coa_code ON chart_of_accounts(account_code);
CREATE INDEX IF NOT EXISTS idx_je_date ON journal_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_je_status ON journal_entries(status);
CREATE INDEX IF NOT EXISTS idx_jel_entry ON journal_entry_lines(journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_jel_account ON journal_entry_lines(account_id);

-- دالة لتحديث الرصيد التلقائي
CREATE OR REPLACE FUNCTION update_account_balance()
RETURNS TRIGGER AS $$
BEGIN
  IF TG_OP = 'INSERT' THEN
    UPDATE chart_of_accounts
    SET balance = balance + NEW.debit - NEW.credit,
        updated_at = now()
    WHERE id = NEW.account_id;
  ELSIF TG_OP = 'UPDATE' THEN
    UPDATE chart_of_accounts
    SET balance = balance - OLD.debit + OLD.credit + NEW.debit - NEW.credit,
        updated_at = now()
    WHERE id = NEW.account_id;
  ELSIF TG_OP = 'DELETE' THEN
    UPDATE chart_of_accounts
    SET balance = balance - OLD.debit + OLD.credit,
        updated_at = now()
    WHERE id = OLD.account_id;
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger لتحديث الرصيد
DROP TRIGGER IF EXISTS trigger_update_account_balance ON journal_entry_lines;
CREATE TRIGGER trigger_update_account_balance
  AFTER INSERT OR UPDATE OR DELETE ON journal_entry_lines
  FOR EACH ROW
  EXECUTE FUNCTION update_account_balance();

-- تفعيل RLS
ALTER TABLE account_types ENABLE ROW LEVEL SECURITY;
ALTER TABLE chart_of_accounts ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entry_lines ENABLE ROW LEVEL SECURITY;

-- سياسات الوصول - أنواع الحسابات (قراءة للجميع)
CREATE POLICY "Allow read account types for authenticated users"
  ON account_types FOR SELECT
  TO authenticated
  USING (true);

-- سياسات الوصول - الشجرة المحاسبية
CREATE POLICY "Allow read chart of accounts for authenticated users"
  ON chart_of_accounts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow insert chart of accounts for authenticated users"
  ON chart_of_accounts FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow update chart of accounts for authenticated users"
  ON chart_of_accounts FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow delete chart of accounts for authenticated users"
  ON chart_of_accounts FOR DELETE
  TO authenticated
  USING (true);

-- سياسات الوصول - القيود المحاسبية
CREATE POLICY "Allow read journal entries for authenticated users"
  ON journal_entries FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow insert journal entries for authenticated users"
  ON journal_entries FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = created_by);

CREATE POLICY "Allow update journal entries for authenticated users"
  ON journal_entries FOR UPDATE
  TO authenticated
  USING (auth.uid() = created_by)
  WITH CHECK (auth.uid() = created_by);

-- سياسات الوصول - سطور القيود
CREATE POLICY "Allow read journal entry lines for authenticated users"
  ON journal_entry_lines FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow insert journal entry lines for authenticated users"
  ON journal_entry_lines FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow update journal entry lines for authenticated users"
  ON journal_entry_lines FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow delete journal entry lines for authenticated users"
  ON journal_entry_lines FOR DELETE
  TO authenticated
  USING (true);

-- إدراج أنواع الحسابات الأساسية
INSERT INTO account_types (name_ar, name_en, code, nature, description) VALUES
  ('الأصول', 'Assets', 'ASSETS', 'debit', 'جميع ممتلكات المنشأة'),
  ('الخصوم', 'Liabilities', 'LIABILITIES', 'credit', 'جميع التزامات المنشأة'),
  ('حقوق الملكية', 'Equity', 'EQUITY', 'credit', 'رأس المال وحقوق المالكين'),
  ('الإيرادات', 'Revenue', 'REVENUE', 'credit', 'جميع إيرادات المنشأة'),
  ('المصروفات', 'Expenses', 'EXPENSES', 'debit', 'جميع مصروفات المنشأة')
ON CONFLICT (code) DO NOTHING;

-- إدراج الشجرة المحاسبية الافتراضية الشاملة
DO $$
DECLARE
  assets_type_id uuid;
  liabilities_type_id uuid;
  equity_type_id uuid;
  revenue_type_id uuid;
  expenses_type_id uuid;
  
  -- الحسابات الرئيسية
  current_assets_id uuid;
  fixed_assets_id uuid;
  current_liabilities_id uuid;
  long_liabilities_id uuid;
  capital_id uuid;
  sales_revenue_id uuid;
  other_revenue_id uuid;
  operating_expenses_id uuid;
  admin_expenses_id uuid;
  financial_expenses_id uuid;
BEGIN
  -- الحصول على معرفات أنواع الحسابات
  SELECT id INTO assets_type_id FROM account_types WHERE code = 'ASSETS';
  SELECT id INTO liabilities_type_id FROM account_types WHERE code = 'LIABILITIES';
  SELECT id INTO equity_type_id FROM account_types WHERE code = 'EQUITY';
  SELECT id INTO revenue_type_id FROM account_types WHERE code = 'REVENUE';
  SELECT id INTO expenses_type_id FROM account_types WHERE code = 'EXPENSES';

  -- ============ الأصول (1xxxx) ============
  
  -- الأصول المتداولة (11xxx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('11000', 'الأصول المتداولة', 'Current Assets', assets_type_id, 1, true)
  RETURNING id INTO current_assets_id;
  
  -- النقدية والبنوك (111xx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account)
  VALUES ('11100', 'النقدية والبنوك', 'Cash and Banks', assets_type_id, current_assets_id, 2, true);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('11101', 'الصندوق', 'Cash on Hand', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11100'), 3),
    ('11102', 'البنك الأهلي', 'National Bank', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11100'), 3),
    ('11103', 'بنك الراجحي', 'Al Rajhi Bank', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11100'), 3),
    ('11104', 'بنك الرياض', 'Riyad Bank', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11100'), 3);
  
  -- العملاء والمدينون (112xx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account)
  VALUES ('11200', 'العملاء والمدينون', 'Accounts Receivable', assets_type_id, current_assets_id, 2, true);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('11201', 'العملاء - تجزئة', 'Customers - Retail', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11200'), 3),
    ('11202', 'العملاء - جملة', 'Customers - Wholesale', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11200'), 3),
    ('11203', 'أوراق القبض', 'Notes Receivable', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11200'), 3),
    ('11204', 'مخصص الديون المشكوك فيها', 'Allowance for Doubtful Debts', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11200'), 3);
  
  -- المخزون (113xx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account)
  VALUES ('11300', 'المخزون', 'Inventory', assets_type_id, current_assets_id, 2, true);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('11301', 'مخزون البضائع', 'Merchandise Inventory', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11300'), 3),
    ('11302', 'مخزون المواد الخام', 'Raw Materials Inventory', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11300'), 3),
    ('11303', 'مخزون الإنتاج تحت التشغيل', 'Work in Progress', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11300'), 3),
    ('11304', 'مخزون المنتجات التامة', 'Finished Goods', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '11300'), 3);
  
  -- الأصول الثابتة (12xxx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('12000', 'الأصول الثابتة', 'Fixed Assets', assets_type_id, 1, true)
  RETURNING id INTO fixed_assets_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('12100', 'الأراضي', 'Land', assets_type_id, fixed_assets_id, 2),
    ('12200', 'المباني', 'Buildings', assets_type_id, fixed_assets_id, 2),
    ('12201', 'مجمع إهلاك المباني', 'Accumulated Depreciation - Buildings', assets_type_id, fixed_assets_id, 2),
    ('12300', 'الآلات والمعدات', 'Machinery and Equipment', assets_type_id, fixed_assets_id, 2),
    ('12301', 'مجمع إهلاك الآلات', 'Accumulated Depreciation - Machinery', assets_type_id, fixed_assets_id, 2),
    ('12400', 'الأثاث والتركيبات', 'Furniture and Fixtures', assets_type_id, fixed_assets_id, 2),
    ('12401', 'مجمع إهلاك الأثاث', 'Accumulated Depreciation - Furniture', assets_type_id, fixed_assets_id, 2),
    ('12500', 'السيارات', 'Vehicles', assets_type_id, fixed_assets_id, 2),
    ('12501', 'مجمع إهلاك السيارات', 'Accumulated Depreciation - Vehicles', assets_type_id, fixed_assets_id, 2),
    ('12600', 'أجهزة الكمبيوتر', 'Computers', assets_type_id, fixed_assets_id, 2),
    ('12601', 'مجمع إهلاك الأجهزة', 'Accumulated Depreciation - Computers', assets_type_id, fixed_assets_id, 2);

  -- ============ الخصوم (2xxxx) ============
  
  -- الخصوم المتداولة (21xxx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('21000', 'الخصوم المتداولة', 'Current Liabilities', liabilities_type_id, 1, true)
  RETURNING id INTO current_liabilities_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('21100', 'الموردون والدائنون', 'Accounts Payable', liabilities_type_id, current_liabilities_id, 2),
    ('21101', 'الموردون - محليون', 'Local Suppliers', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '21100'), 3),
    ('21102', 'الموردون - أجانب', 'Foreign Suppliers', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '21100'), 3),
    ('21200', 'أوراق الدفع', 'Notes Payable', liabilities_type_id, current_liabilities_id, 2),
    ('21300', 'القروض قصيرة الأجل', 'Short-term Loans', liabilities_type_id, current_liabilities_id, 2),
    ('21400', 'المصروفات المستحقة', 'Accrued Expenses', liabilities_type_id, current_liabilities_id, 2),
    ('21500', 'الضرائب المستحقة', 'Taxes Payable', liabilities_type_id, current_liabilities_id, 2),
    ('21501', 'ضريبة القيمة المضافة', 'VAT Payable', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '21500'), 3),
    ('21502', 'ضريبة الدخل', 'Income Tax Payable', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '21500'), 3);
  
  -- الخصوم طويلة الأجل (22xxx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('22000', 'الخصوم طويلة الأجل', 'Long-term Liabilities', liabilities_type_id, 1, true)
  RETURNING id INTO long_liabilities_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('22100', 'القروض طويلة الأجل', 'Long-term Loans', liabilities_type_id, long_liabilities_id, 2),
    ('22200', 'السندات', 'Bonds Payable', liabilities_type_id, long_liabilities_id, 2);

  -- ============ حقوق الملكية (3xxxx) ============
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('30000', 'حقوق الملكية', 'Equity', equity_type_id, 1, true)
  RETURNING id INTO capital_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('31000', 'رأس المال', 'Capital', equity_type_id, capital_id, 2),
    ('32000', 'الأرباح المحتجزة', 'Retained Earnings', equity_type_id, capital_id, 2),
    ('33000', 'المسحوبات الشخصية', 'Drawings', equity_type_id, capital_id, 2),
    ('34000', 'الاحتياطيات', 'Reserves', equity_type_id, capital_id, 2);

  -- ============ الإيرادات (4xxxx) ============
  
  -- إيرادات المبيعات (41xxx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('41000', 'إيرادات المبيعات', 'Sales Revenue', revenue_type_id, 1, true)
  RETURNING id INTO sales_revenue_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('41100', 'مبيعات البضائع', 'Merchandise Sales', revenue_type_id, sales_revenue_id, 2),
    ('41200', 'مبيعات الخدمات', 'Service Revenue', revenue_type_id, sales_revenue_id, 2),
    ('41300', 'مردودات المبيعات', 'Sales Returns', revenue_type_id, sales_revenue_id, 2),
    ('41400', 'خصم المبيعات', 'Sales Discounts', revenue_type_id, sales_revenue_id, 2);
  
  -- الإيرادات الأخرى (42xxx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('42000', 'الإيرادات الأخرى', 'Other Revenue', revenue_type_id, 1, true)
  RETURNING id INTO other_revenue_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('42100', 'إيرادات الفوائد', 'Interest Income', revenue_type_id, other_revenue_id, 2),
    ('42200', 'إيرادات الإيجار', 'Rental Income', revenue_type_id, other_revenue_id, 2),
    ('42300', 'أرباح بيع أصول', 'Gain on Asset Sale', revenue_type_id, other_revenue_id, 2),
    ('42400', 'إيرادات متنوعة', 'Miscellaneous Income', revenue_type_id, other_revenue_id, 2);

  -- ============ المصروفات (5xxxx) ============
  
  -- تكلفة المبيعات (51xxx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('51000', 'تكلفة المبيعات', 'Cost of Goods Sold', expenses_type_id, 1, true);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('51100', 'تكلفة البضاعة المباعة', 'Cost of Merchandise Sold', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '51000'), 2),
    ('51200', 'مشتريات', 'Purchases', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '51000'), 2),
    ('51300', 'مردودات المشتريات', 'Purchase Returns', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '51000'), 2);
  
  -- المصروفات التشغيلية (52xxx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('52000', 'المصروفات التشغيلية', 'Operating Expenses', expenses_type_id, 1, true)
  RETURNING id INTO operating_expenses_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('52100', 'رواتب وأجور', 'Salaries and Wages', expenses_type_id, operating_expenses_id, 2),
    ('52200', 'إيجارات', 'Rent Expense', expenses_type_id, operating_expenses_id, 2),
    ('52300', 'كهرباء ومياه', 'Utilities', expenses_type_id, operating_expenses_id, 2),
    ('52400', 'صيانة', 'Maintenance', expenses_type_id, operating_expenses_id, 2),
    ('52500', 'تأمينات', 'Insurance', expenses_type_id, operating_expenses_id, 2),
    ('52600', 'دعاية وإعلان', 'Advertising', expenses_type_id, operating_expenses_id, 2),
    ('52700', 'اتصالات', 'Communications', expenses_type_id, operating_expenses_id, 2),
    ('52800', 'قرطاسية', 'Stationery', expenses_type_id, operating_expenses_id, 2);
  
  -- المصروفات الإدارية (53xxx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('53000', 'المصروفات الإدارية', 'Administrative Expenses', expenses_type_id, 1, true)
  RETURNING id INTO admin_expenses_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('53100', 'رواتب إدارية', 'Administrative Salaries', expenses_type_id, admin_expenses_id, 2),
    ('53200', 'مصروفات قانونية', 'Legal Fees', expenses_type_id, admin_expenses_id, 2),
    ('53300', 'أتعاب مهنية', 'Professional Fees', expenses_type_id, admin_expenses_id, 2),
    ('53400', 'رسوم حكومية', 'Government Fees', expenses_type_id, admin_expenses_id, 2);
  
  -- المصروفات المالية (54xxx)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account)
  VALUES ('54000', 'المصروفات المالية', 'Financial Expenses', expenses_type_id, 1, true)
  RETURNING id INTO financial_expenses_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level)
  VALUES 
    ('54100', 'فوائد قروض', 'Interest Expense', expenses_type_id, financial_expenses_id, 2),
    ('54200', 'عمولات بنكية', 'Bank Charges', expenses_type_id, financial_expenses_id, 2),
    ('54300', 'خسائر فروق عملة', 'Foreign Exchange Loss', expenses_type_id, financial_expenses_id, 2);

END $$;
