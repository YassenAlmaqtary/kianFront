/*
  # تطوير الشجرة المحاسبية - متوافقة مع المعايير الدولية والمحلية
  
  ## نظرة عامة
  هذا الملف يطور الشجرة المحاسبية لتكون متوافقة بالكامل مع:
  - المعايير المحاسبية الدولية (IFRS)
  - المعايير السعودية (SOCPA)
  - متطلبات هيئة الزكاة والضريبة والجمارك (ZATCA)
  
  ## التحسينات الرئيسية
  
  ### 1. إضافة مراكز التكلفة (Cost Centers)
  جدول جديد لتتبع التكاليف حسب الأقسام والمشاريع:
  - `id` - المعرف الفريد
  - `code` - رمز مركز التكلفة
  - `name_ar` - الاسم بالعربية
  - `name_en` - الاسم بالإنجليزية
  - `parent_id` - المركز الأب (للتسلسل الهرمي)
  - `is_active` - حالة التفعيل
  
  ### 2. إضافة الأصول المعنوية (Intangible Assets)
  - الشهرة (Goodwill)
  - براءات الاختراع (Patents)
  - العلامات التجارية (Trademarks)
  - البرمجيات (Software)
  - حقوق الامتياز (Franchises)
  
  ### 3. إضافة الاستثمارات (Investments)
  - استثمارات قصيرة الأجل (Short-term Investments)
  - استثمارات طويلة الأجل (Long-term Investments)
  - استثمارات في شركات تابعة (Investment in Subsidiaries)
  - استثمارات في شركات شقيقة (Investment in Associates)
  
  ### 4. حسابات الزكاة والضريبة السعودية
  - الزكاة المستحقة (Zakat Payable)
  - ضريبة الاستقطاع (Withholding Tax)
  - ضريبة القيمة المضافة - مدخلات (VAT Input)
  - ضريبة القيمة المضافة - مخرجات (VAT Output)
  - مخصص الزكاة (Zakat Provision)
  
  ### 5. حسابات التكاليف الصناعية
  - المواد المباشرة (Direct Materials)
  - الأجور المباشرة (Direct Labor)
  - التكاليف الصناعية غير المباشرة (Manufacturing Overhead)
  - الإنتاج تحت التشغيل (Work in Progress)
  - المنتجات التامة (Finished Goods)
  
  ### 6. حسابات الموارد البشرية
  - رواتب الموظفين (Employee Salaries)
  - تأمينات اجتماعية (Social Insurance)
  - مكافآت نهاية الخدمة (End of Service Benefits)
  - بدلات ومزايا (Allowances and Benefits)
  
  ### 7. حسابات متقدمة للأصول
  - أصول غير ملموسة قيد التطوير
  - استثمارات عقارية (Investment Properties)
  - أصول حق الاستخدام (Right-of-Use Assets) - IFRS 16
  - مجمع الإهلاك للأصول المعنوية
  
  ### 8. حسابات التزامات متقدمة
  - التزامات الإيجار (Lease Liabilities) - IFRS 16
  - مخصصات الضمان (Warranty Provisions)
  - مخصصات إعادة الهيكلة (Restructuring Provisions)
  - التزامات منافع الموظفين (Employee Benefit Obligations)
  
  ## الأمان
  - تفعيل RLS على جميع الجداول الجديدة
  - سياسات وصول محدثة للمستخدمين المصادق عليهم
*/

-- إضافة جدول مراكز التكلفة
CREATE TABLE IF NOT EXISTS cost_centers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name_ar text NOT NULL,
  name_en text NOT NULL,
  parent_id uuid REFERENCES cost_centers(id),
  description text,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إضافة عمود مركز التكلفة لسطور القيود
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'journal_entry_lines' AND column_name = 'cost_center_id'
  ) THEN
    ALTER TABLE journal_entry_lines 
    ADD COLUMN cost_center_id uuid REFERENCES cost_centers(id);
  END IF;
END $$;

-- إضافة عمود لتحديد نوع الحساب (تفصيلي أو إجمالي)
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'chart_of_accounts' AND column_name = 'allow_posting'
  ) THEN
    ALTER TABLE chart_of_accounts 
    ADD COLUMN allow_posting boolean DEFAULT true;
  END IF;
END $$;

-- إنشاء فهارس للأداء
CREATE INDEX IF NOT EXISTS idx_cost_centers_code ON cost_centers(code);
CREATE INDEX IF NOT EXISTS idx_cost_centers_parent ON cost_centers(parent_id);
CREATE INDEX IF NOT EXISTS idx_jel_cost_center ON journal_entry_lines(cost_center_id);

-- تفعيل RLS على مراكز التكلفة
ALTER TABLE cost_centers ENABLE ROW LEVEL SECURITY;

-- سياسات الوصول لمراكز التكلفة
CREATE POLICY "Allow read cost centers for authenticated users"
  ON cost_centers FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Allow insert cost centers for authenticated users"
  ON cost_centers FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Allow update cost centers for authenticated users"
  ON cost_centers FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Allow delete cost centers for authenticated users"
  ON cost_centers FOR DELETE
  TO authenticated
  USING (true);

-- حذف البيانات القديمة إذا كانت موجودة لإعادة البناء
DELETE FROM chart_of_accounts;

-- إدراج الشجرة المحاسبية المتوافقة مع IFRS و SOCPA
DO $$
DECLARE
  assets_type_id uuid;
  liabilities_type_id uuid;
  equity_type_id uuid;
  revenue_type_id uuid;
  expenses_type_id uuid;
  
  -- المستوى 1 - الحسابات الرئيسية
  current_assets_id uuid;
  non_current_assets_id uuid;
  current_liabilities_id uuid;
  non_current_liabilities_id uuid;
  equity_id uuid;
  revenue_id uuid;
  cogs_id uuid;
  expenses_id uuid;
BEGIN
  -- الحصول على معرفات أنواع الحسابات
  SELECT id INTO assets_type_id FROM account_types WHERE code = 'ASSETS';
  SELECT id INTO liabilities_type_id FROM account_types WHERE code = 'LIABILITIES';
  SELECT id INTO equity_type_id FROM account_types WHERE code = 'EQUITY';
  SELECT id INTO revenue_type_id FROM account_types WHERE code = 'REVENUE';
  SELECT id INTO expenses_type_id FROM account_types WHERE code = 'EXPENSES';

  -- ============================================================
  -- 1. الأصول (ASSETS) - حسب IAS 1
  -- ============================================================
  
  -- 1.1 الأصول المتداولة (Current Assets)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account, allow_posting)
  VALUES ('1000', 'الأصول المتداولة', 'Current Assets', assets_type_id, 1, true, false)
  RETURNING id INTO current_assets_id;
  
  -- 1.1.1 النقدية وما يعادلها (Cash and Cash Equivalents) - IAS 7
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('1100', 'النقدية وما يعادلها', 'Cash and Cash Equivalents', assets_type_id, current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('1101', 'الصندوق - المكتب الرئيسي', 'Cash on Hand - Head Office', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1100'), 3, true),
    ('1102', 'الصندوق - الفرع الأول', 'Cash on Hand - Branch 1', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1100'), 3, true),
    ('1103', 'العملة الأجنبية - دولار أمريكي', 'Foreign Currency - USD', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1100'), 3, true),
    ('1104', 'العملة الأجنبية - يورو', 'Foreign Currency - EUR', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1100'), 3, true),
    ('1105', 'البنك الأهلي التجاري', 'National Commercial Bank', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1100'), 3, true),
    ('1106', 'مصرف الراجحي', 'Al Rajhi Bank', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1100'), 3, true),
    ('1107', 'بنك الرياض', 'Riyad Bank', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1100'), 3, true),
    ('1108', 'بنك البلاد', 'Bank AlBilad', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1100'), 3, true),
    ('1109', 'الودائع قصيرة الأجل', 'Short-term Deposits', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1100'), 3, true),
    ('1110', 'الشيكات تحت التحصيل', 'Checks Under Collection', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1100'), 3, true);
  
  -- 1.1.2 الاستثمارات قصيرة الأجل (Short-term Investments) - IFRS 9
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('1200', 'الاستثمارات قصيرة الأجل', 'Short-term Investments', assets_type_id, current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('1201', 'أسهم متاحة للبيع', 'Available-for-Sale Securities', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1200'), 3, true),
    ('1202', 'سندات قصيرة الأجل', 'Short-term Bonds', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1200'), 3, true),
    ('1203', 'صناديق استثمار', 'Investment Funds', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1200'), 3, true);
  
  -- 1.1.3 العملاء والمدينون (Trade Receivables) - IFRS 15
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('1300', 'العملاء والمدينون', 'Trade and Other Receivables', assets_type_id, current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('1301', 'العملاء - محليون', 'Local Customers', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1300'), 3, true),
    ('1302', 'العملاء - أجانب', 'Foreign Customers', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1300'), 3, true),
    ('1303', 'أوراق القبض', 'Notes Receivable', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1300'), 3, true),
    ('1304', 'العملاء - شركات تابعة', 'Related Party Receivables', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1300'), 3, true),
    ('1305', 'مخصص الديون المشكوك في تحصيلها', 'Allowance for Doubtful Accounts', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1300'), 3, true),
    ('1306', 'مخصص خصم الكمية', 'Allowance for Sales Discounts', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1300'), 3, true);
  
  -- 1.1.4 المخزون (Inventory) - IAS 2
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('1400', 'المخزون', 'Inventory', assets_type_id, current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('1401', 'بضاعة جاهزة للبيع', 'Merchandise Inventory', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1400'), 3, true),
    ('1402', 'مواد خام', 'Raw Materials', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1400'), 3, true),
    ('1403', 'إنتاج تحت التشغيل', 'Work in Progress', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1400'), 3, true),
    ('1404', 'منتجات تامة الصنع', 'Finished Goods', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1400'), 3, true),
    ('1405', 'قطع غيار', 'Spare Parts', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1400'), 3, true),
    ('1406', 'مواد تعبئة وتغليف', 'Packaging Materials', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1400'), 3, true),
    ('1407', 'بضاعة في الطريق', 'Goods in Transit', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1400'), 3, true),
    ('1408', 'مخصص هبوط أسعار المخزون', 'Inventory Valuation Allowance', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1400'), 3, true);
  
  -- 1.1.5 المصروفات المدفوعة مقدماً (Prepaid Expenses)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('1500', 'المصروفات المدفوعة مقدماً', 'Prepaid Expenses', assets_type_id, current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('1501', 'إيجار مدفوع مقدماً', 'Prepaid Rent', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1500'), 3, true),
    ('1502', 'تأمين مدفوع مقدماً', 'Prepaid Insurance', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1500'), 3, true),
    ('1503', 'رسوم اشتراكات مدفوعة مقدماً', 'Prepaid Subscriptions', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1500'), 3, true),
    ('1504', 'دفعات مقدمة للموردين', 'Advances to Suppliers', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1500'), 3, true);
  
  -- 1.1.6 ضريبة القيمة المضافة - مدخلات (VAT Input)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('1600', 'ضريبة القيمة المضافة - مدخلات', 'VAT Input', assets_type_id, current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('1601', 'ض.ق.م على المشتريات', 'VAT on Purchases', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1600'), 3, true),
    ('1602', 'ض.ق.م على المصروفات', 'VAT on Expenses', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1600'), 3, true),
    ('1603', 'ض.ق.م على الأصول', 'VAT on Assets', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1600'), 3, true),
    ('1604', 'ض.ق.م قابلة للاسترداد', 'VAT Recoverable', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '1600'), 3, true);
  
  -- 1.2 الأصول غير المتداولة (Non-Current Assets)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account, allow_posting)
  VALUES ('2000', 'الأصول غير المتداولة', 'Non-Current Assets', assets_type_id, 1, true, false)
  RETURNING id INTO non_current_assets_id;
  
  -- 1.2.1 الممتلكات والآلات والمعدات (PP&E) - IAS 16
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('2100', 'الممتلكات والآلات والمعدات', 'Property, Plant and Equipment', assets_type_id, non_current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('2101', 'الأراضي', 'Land', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2102', 'المباني', 'Buildings', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2103', 'مجمع إهلاك المباني', 'Accumulated Depreciation - Buildings', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2104', 'الآلات والمعدات', 'Machinery and Equipment', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2105', 'مجمع إهلاك الآلات والمعدات', 'Accumulated Depreciation - Machinery', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2106', 'الأثاث والتجهيزات', 'Furniture and Fixtures', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2107', 'مجمع إهلاك الأثاث', 'Accumulated Depreciation - Furniture', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2108', 'السيارات والمركبات', 'Vehicles', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2109', 'مجمع إهلاك السيارات', 'Accumulated Depreciation - Vehicles', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2110', 'أجهزة الحاسب الآلي', 'Computer Equipment', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2111', 'مجمع إهلاك أجهزة الحاسب', 'Accumulated Depreciation - Computers', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2112', 'معدات المكاتب', 'Office Equipment', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2113', 'مجمع إهلاك معدات المكاتب', 'Accumulated Depreciation - Office Equipment', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true),
    ('2114', 'أصول ثابتة تحت الإنشاء', 'Construction in Progress', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2100'), 3, true);
  
  -- 1.2.2 أصول حق الاستخدام (Right-of-Use Assets) - IFRS 16
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('2200', 'أصول حق الاستخدام', 'Right-of-Use Assets', assets_type_id, non_current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('2201', 'حق استخدام - مباني', 'ROU Assets - Buildings', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2200'), 3, true),
    ('2202', 'مجمع إهلاك - حق استخدام مباني', 'Accumulated Amortization - ROU Buildings', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2200'), 3, true),
    ('2203', 'حق استخدام - معدات', 'ROU Assets - Equipment', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2200'), 3, true),
    ('2204', 'مجمع إهلاك - حق استخدام معدات', 'Accumulated Amortization - ROU Equipment', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2200'), 3, true);
  
  -- 1.2.3 الاستثمارات العقارية (Investment Properties) - IAS 40
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('2300', 'الاستثمارات العقارية', 'Investment Properties', assets_type_id, non_current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('2301', 'عقارات استثمارية', 'Investment Real Estate', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2300'), 3, true),
    ('2302', 'مجمع إهلاك العقارات الاستثمارية', 'Accumulated Depreciation - Investment Properties', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2300'), 3, true);
  
  -- 1.2.4 الأصول غير الملموسة (Intangible Assets) - IAS 38
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('2400', 'الأصول غير الملموسة', 'Intangible Assets', assets_type_id, non_current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('2401', 'الشهرة', 'Goodwill', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true),
    ('2402', 'براءات الاختراع', 'Patents', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true),
    ('2403', 'مجمع إطفاء براءات الاختراع', 'Accumulated Amortization - Patents', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true),
    ('2404', 'العلامات التجارية', 'Trademarks', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true),
    ('2405', 'مجمع إطفاء العلامات التجارية', 'Accumulated Amortization - Trademarks', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true),
    ('2406', 'البرمجيات', 'Software', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true),
    ('2407', 'مجمع إطفاء البرمجيات', 'Accumulated Amortization - Software', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true),
    ('2408', 'حقوق الامتياز', 'Franchise Rights', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true),
    ('2409', 'مجمع إطفاء حقوق الامتياز', 'Accumulated Amortization - Franchise', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true),
    ('2410', 'تكاليف تطوير منتجات', 'Product Development Costs', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true),
    ('2411', 'مجمع إطفاء تكاليف التطوير', 'Accumulated Amortization - Development', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2400'), 3, true);
  
  -- 1.2.5 الاستثمارات طويلة الأجل (Long-term Investments) - IFRS 9
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('2500', 'الاستثمارات طويلة الأجل', 'Long-term Investments', assets_type_id, non_current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('2501', 'استثمارات في شركات تابعة', 'Investment in Subsidiaries', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2500'), 3, true),
    ('2502', 'استثمارات في شركات شقيقة', 'Investment in Associates', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2500'), 3, true),
    ('2503', 'استثمارات في مشاريع مشتركة', 'Investment in Joint Ventures', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2500'), 3, true),
    ('2504', 'سندات طويلة الأجل', 'Long-term Bonds', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2500'), 3, true),
    ('2505', 'أسهم محتفظ بها للاستثمار', 'Equity Investments at Fair Value', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2500'), 3, true);
  
  -- 1.2.6 الأصول الأخرى (Other Non-Current Assets)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('2600', 'أصول أخرى غير متداولة', 'Other Non-Current Assets', assets_type_id, non_current_assets_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('2601', 'تأمينات مستردة', 'Refundable Deposits', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2600'), 3, true),
    ('2602', 'أصول ضريبية مؤجلة', 'Deferred Tax Assets', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2600'), 3, true),
    ('2603', 'قروض للموظفين - طويلة الأجل', 'Employee Loans - Long-term', assets_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '2600'), 3, true);

  -- ============================================================
  -- 2. الالتزامات (LIABILITIES) - حسب IAS 1
  -- ============================================================
  
  -- 2.1 الالتزامات المتداولة (Current Liabilities)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account, allow_posting)
  VALUES ('3000', 'الالتزامات المتداولة', 'Current Liabilities', liabilities_type_id, 1, true, false)
  RETURNING id INTO current_liabilities_id;
  
  -- 2.1.1 الموردون والدائنون (Trade Payables)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('3100', 'الموردون والدائنون', 'Trade and Other Payables', liabilities_type_id, current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('3101', 'الموردون - محليون', 'Local Suppliers', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3100'), 3, true),
    ('3102', 'الموردون - أجانب', 'Foreign Suppliers', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3100'), 3, true),
    ('3103', 'أوراق الدفع', 'Notes Payable', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3100'), 3, true),
    ('3104', 'دائنون - أطراف ذات علاقة', 'Related Party Payables', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3100'), 3, true);
  
  -- 2.1.2 القروض قصيرة الأجل (Short-term Borrowings)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('3200', 'القروض قصيرة الأجل', 'Short-term Borrowings', liabilities_type_id, current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('3201', 'قروض بنكية قصيرة الأجل', 'Bank Overdraft', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3200'), 3, true),
    ('3202', 'الجزء المتداول من القروض طويلة الأجل', 'Current Portion of Long-term Debt', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3200'), 3, true);
  
  -- 2.1.3 المصروفات المستحقة (Accrued Expenses)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('3300', 'المصروفات المستحقة', 'Accrued Expenses', liabilities_type_id, current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('3301', 'رواتب وأجور مستحقة', 'Accrued Salaries', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3300'), 3, true),
    ('3302', 'إيجارات مستحقة', 'Accrued Rent', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3300'), 3, true),
    ('3303', 'مصروفات مستحقة أخرى', 'Other Accrued Expenses', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3300'), 3, true),
    ('3304', 'فوائد مستحقة', 'Accrued Interest', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3300'), 3, true);
  
  -- 2.1.4 الضرائب والزكاة (Taxes and Zakat)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('3400', 'الضرائب والزكاة', 'Taxes and Zakat', liabilities_type_id, current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('3401', 'ضريبة القيمة المضافة - مخرجات', 'VAT Output', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3400'), 3, true),
    ('3402', 'ضريبة القيمة المضافة مستحقة الدفع', 'VAT Payable', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3400'), 3, true),
    ('3403', 'الزكاة المستحقة', 'Zakat Payable', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3400'), 3, true),
    ('3404', 'ضريبة الاستقطاع', 'Withholding Tax Payable', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3400'), 3, true),
    ('3405', 'ضريبة الدخل المستحقة', 'Income Tax Payable', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3400'), 3, true),
    ('3406', 'مخصص الزكاة', 'Zakat Provision', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3400'), 3, true);
  
  -- 2.1.5 التزامات الموظفين (Employee Benefits)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('3500', 'التزامات الموظفين قصيرة الأجل', 'Short-term Employee Benefits', liabilities_type_id, current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('3501', 'التأمينات الاجتماعية', 'Social Insurance Payable', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3500'), 3, true),
    ('3502', 'مستحقات الإجازات', 'Vacation Accrual', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3500'), 3, true),
    ('3503', 'مكافآت مستحقة', 'Bonuses Payable', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3500'), 3, true),
    ('3504', 'سلف موظفين', 'Employee Advances', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3500'), 3, true);
  
  -- 2.1.6 الإيرادات المؤجلة (Deferred Revenue) - IFRS 15
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('3600', 'الإيرادات المؤجلة', 'Deferred Revenue', liabilities_type_id, current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('3601', 'إيرادات مقدمة من العملاء', 'Customer Advances', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3600'), 3, true),
    ('3602', 'إيرادات اشتراكات مؤجلة', 'Deferred Subscription Revenue', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '3600'), 3, true);
  
  -- 2.2 الالتزامات غير المتداولة (Non-Current Liabilities)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account, allow_posting)
  VALUES ('4000', 'الالتزامات غير المتداولة', 'Non-Current Liabilities', liabilities_type_id, 1, true, false)
  RETURNING id INTO non_current_liabilities_id;
  
  -- 2.2.1 القروض طويلة الأجل (Long-term Borrowings)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('4100', 'القروض طويلة الأجل', 'Long-term Borrowings', liabilities_type_id, non_current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('4101', 'قروض بنكية طويلة الأجل', 'Long-term Bank Loans', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '4100'), 3, true),
    ('4102', 'سندات طويلة الأجل', 'Long-term Bonds', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '4100'), 3, true);
  
  -- 2.2.2 التزامات الإيجار (Lease Liabilities) - IFRS 16
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('4200', 'التزامات الإيجار', 'Lease Liabilities', liabilities_type_id, non_current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('4201', 'التزامات إيجار - مباني', 'Lease Liabilities - Buildings', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '4200'), 3, true),
    ('4202', 'التزامات إيجار - معدات', 'Lease Liabilities - Equipment', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '4200'), 3, true);
  
  -- 2.2.3 مخصص مكافأة نهاية الخدمة (End of Service Benefits) - IAS 19
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('4300', 'مخصص مكافأة نهاية الخدمة', 'End of Service Benefits', liabilities_type_id, non_current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('4301', 'مخصص مكافأة نهاية الخدمة', 'Provision for End of Service Benefits', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '4300'), 3, true);
  
  -- 2.2.4 مخصصات أخرى (Other Provisions) - IAS 37
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('4400', 'مخصصات أخرى', 'Other Provisions', liabilities_type_id, non_current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('4401', 'مخصص الضمان', 'Warranty Provision', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '4400'), 3, true),
    ('4402', 'مخصص القضايا القانونية', 'Legal Claims Provision', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '4400'), 3, true),
    ('4403', 'مخصص إعادة الهيكلة', 'Restructuring Provision', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '4400'), 3, true);
  
  -- 2.2.5 التزامات ضريبية مؤجلة (Deferred Tax Liabilities) - IAS 12
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('4500', 'التزامات ضريبية مؤجلة', 'Deferred Tax Liabilities', liabilities_type_id, non_current_liabilities_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('4501', 'التزامات ضريبية مؤجلة', 'Deferred Tax Liabilities', liabilities_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '4500'), 3, true);

  -- ============================================================
  -- 3. حقوق الملكية (EQUITY) - حسب IAS 1
  -- ============================================================
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account, allow_posting)
  VALUES ('5000', 'حقوق الملكية', 'Equity', equity_type_id, 1, true, false)
  RETURNING id INTO equity_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('5100', 'رأس المال', 'Share Capital', equity_type_id, equity_id, 2, true),
    ('5200', 'علاوة الإصدار', 'Share Premium', equity_type_id, equity_id, 2, true),
    ('5300', 'الأرباح المحتجزة', 'Retained Earnings', equity_type_id, equity_id, 2, true),
    ('5400', 'احتياطي نظامي', 'Statutory Reserve', equity_type_id, equity_id, 2, true),
    ('5500', 'احتياطي اختياري', 'Voluntary Reserve', equity_type_id, equity_id, 2, true),
    ('5600', 'احتياطي إعادة التقييم', 'Revaluation Reserve', equity_type_id, equity_id, 2, true),
    ('5700', 'احتياطي القيمة العادلة', 'Fair Value Reserve', equity_type_id, equity_id, 2, true),
    ('5800', 'احتياطي فروق ترجمة عملات أجنبية', 'Foreign Currency Translation Reserve', equity_type_id, equity_id, 2, true),
    ('5900', 'المسحوبات الشخصية', 'Drawings', equity_type_id, equity_id, 2, true),
    ('5950', 'صافي الدخل للسنة الحالية', 'Net Income for Current Year', equity_type_id, equity_id, 2, true);

  -- ============================================================
  -- 4. الإيرادات (REVENUE) - حسب IFRS 15
  -- ============================================================
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account, allow_posting)
  VALUES ('6000', 'الإيرادات', 'Revenue', revenue_type_id, 1, true, false)
  RETURNING id INTO revenue_id;
  
  -- 4.1 إيرادات التشغيل (Operating Revenue)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('6100', 'إيرادات المبيعات', 'Sales Revenue', revenue_type_id, revenue_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('6101', 'مبيعات محلية', 'Local Sales', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6100'), 3, true),
    ('6102', 'مبيعات تصدير', 'Export Sales', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6100'), 3, true),
    ('6103', 'إيرادات الخدمات', 'Service Revenue', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6100'), 3, true),
    ('6104', 'مردودات المبيعات', 'Sales Returns', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6100'), 3, true),
    ('6105', 'خصم مسموح به', 'Sales Discounts', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6100'), 3, true),
    ('6106', 'خصم الكمية', 'Volume Discounts', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6100'), 3, true);
  
  -- 4.2 الإيرادات الأخرى (Other Income)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('6200', 'إيرادات أخرى', 'Other Income', revenue_type_id, revenue_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('6201', 'إيرادات الإيجار', 'Rental Income', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6200'), 3, true),
    ('6202', 'أرباح بيع أصول ثابتة', 'Gain on Disposal of Fixed Assets', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6200'), 3, true),
    ('6203', 'إيرادات أرباح أسهم', 'Dividend Income', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6200'), 3, true),
    ('6204', 'إيرادات فوائد', 'Interest Income', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6200'), 3, true),
    ('6205', 'أرباح فروق عملة', 'Foreign Exchange Gains', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6200'), 3, true),
    ('6206', 'إيرادات عمولات', 'Commission Income', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6200'), 3, true),
    ('6207', 'إيرادات متنوعة', 'Miscellaneous Income', revenue_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '6200'), 3, true);

  -- ============================================================
  -- 5. تكلفة المبيعات (COST OF GOODS SOLD) - حسب IAS 2
  -- ============================================================
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account, allow_posting)
  VALUES ('7000', 'تكلفة المبيعات', 'Cost of Goods Sold', expenses_type_id, 1, true, false)
  RETURNING id INTO cogs_id;
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('7100', 'تكلفة البضاعة المباعة', 'Cost of Merchandise Sold', expenses_type_id, cogs_id, 2, true),
    ('7200', 'تكلفة المواد المباشرة', 'Direct Materials Cost', expenses_type_id, cogs_id, 2, true),
    ('7300', 'تكلفة الأجور المباشرة', 'Direct Labor Cost', expenses_type_id, cogs_id, 2, true),
    ('7400', 'تكاليف صناعية غير مباشرة', 'Manufacturing Overhead', expenses_type_id, cogs_id, 2, true),
    ('7500', 'مشتريات', 'Purchases', expenses_type_id, cogs_id, 2, true),
    ('7510', 'مردودات المشتريات', 'Purchase Returns', expenses_type_id, cogs_id, 2, true),
    ('7520', 'خصم مكتسب', 'Purchase Discounts', expenses_type_id, cogs_id, 2, true),
    ('7600', 'مصاريف شحن المشتريات', 'Freight-In', expenses_type_id, cogs_id, 2, true),
    ('7700', 'مصاريف جمركية', 'Customs Duties', expenses_type_id, cogs_id, 2, true);

  -- ============================================================
  -- 6. المصروفات (EXPENSES)
  -- ============================================================
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, level, is_main_account, allow_posting)
  VALUES ('8000', 'المصروفات', 'Expenses', expenses_type_id, 1, true, false)
  RETURNING id INTO expenses_id;
  
  -- 6.1 مصروفات البيع والتسويق (Selling and Marketing Expenses)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('8100', 'مصروفات البيع والتسويق', 'Selling and Marketing Expenses', expenses_type_id, expenses_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('8101', 'رواتب موظفي المبيعات', 'Sales Staff Salaries', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8100'), 3, true),
    ('8102', 'عمولات المبيعات', 'Sales Commissions', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8100'), 3, true),
    ('8103', 'دعاية وإعلان', 'Advertising and Marketing', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8100'), 3, true),
    ('8104', 'مصاريف معارض', 'Exhibition Expenses', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8100'), 3, true),
    ('8105', 'مصاريف شحن المبيعات', 'Freight-Out', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8100'), 3, true),
    ('8106', 'تكاليف التعبئة والتغليف', 'Packaging Costs', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8100'), 3, true),
    ('8107', 'مصاريف الضمان', 'Warranty Expenses', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8100'), 3, true);
  
  -- 6.2 المصروفات الإدارية والعمومية (General and Administrative Expenses)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('8200', 'المصروفات الإدارية والعمومية', 'General and Administrative Expenses', expenses_type_id, expenses_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('8201', 'رواتب إدارية', 'Administrative Salaries', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8202', 'بدلات ومزايا الموظفين', 'Employee Benefits and Allowances', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8203', 'تأمينات اجتماعية', 'Social Insurance', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8204', 'مصروف مكافأة نهاية الخدمة', 'End of Service Benefits Expense', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8205', 'تدريب وتطوير', 'Training and Development', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8206', 'إيجار', 'Rent Expense', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8207', 'كهرباء ومياه', 'Utilities', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8208', 'اتصالات وإنترنت', 'Communications and Internet', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8209', 'قرطاسية ومطبوعات', 'Stationery and Printing', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8210', 'صيانة وإصلاح', 'Maintenance and Repairs', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8211', 'تأمينات', 'Insurance', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8212', 'ضيافة', 'Hospitality', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8213', 'سفر وانتقالات', 'Travel and Transportation', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8214', 'أتعاب مهنية', 'Professional Fees', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8215', 'أتعاب قانونية', 'Legal Fees', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8216', 'أتعاب استشارية', 'Consulting Fees', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8217', 'أتعاب مراجعة', 'Audit Fees', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8218', 'رسوم حكومية', 'Government Fees', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8219', 'اشتراكات', 'Subscriptions', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true),
    ('8220', 'مصروفات متنوعة', 'Miscellaneous Expenses', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8200'), 3, true);
  
  -- 6.3 مصروفات الإهلاك والإطفاء (Depreciation and Amortization)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('8300', 'مصروفات الإهلاك والإطفاء', 'Depreciation and Amortization', expenses_type_id, expenses_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('8301', 'إهلاك المباني', 'Depreciation - Buildings', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8300'), 3, true),
    ('8302', 'إهلاك الآلات والمعدات', 'Depreciation - Machinery', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8300'), 3, true),
    ('8303', 'إهلاك الأثاث والتجهيزات', 'Depreciation - Furniture', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8300'), 3, true),
    ('8304', 'إهلاك السيارات', 'Depreciation - Vehicles', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8300'), 3, true),
    ('8305', 'إهلاك أجهزة الحاسب', 'Depreciation - Computers', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8300'), 3, true),
    ('8306', 'إهلاك أصول حق الاستخدام', 'Depreciation - ROU Assets', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8300'), 3, true),
    ('8307', 'إطفاء الأصول غير الملموسة', 'Amortization - Intangible Assets', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8300'), 3, true);
  
  -- 6.4 المصروفات المالية (Finance Costs) - IAS 23
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('8400', 'المصروفات المالية', 'Finance Costs', expenses_type_id, expenses_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('8401', 'فوائد قروض', 'Interest Expense', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8400'), 3, true),
    ('8402', 'عمولات بنكية', 'Bank Charges', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8400'), 3, true),
    ('8403', 'فوائد التزامات الإيجار', 'Interest on Lease Liabilities', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8400'), 3, true),
    ('8404', 'خسائر فروق عملة', 'Foreign Exchange Loss', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8400'), 3, true);
  
  -- 6.5 الزكاة والضرائب (Zakat and Taxes)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('8500', 'الزكاة والضرائب', 'Zakat and Taxes', expenses_type_id, expenses_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('8501', 'مصروف الزكاة', 'Zakat Expense', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8500'), 3, true),
    ('8502', 'مصروف ضريبة الدخل', 'Income Tax Expense', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8500'), 3, true),
    ('8503', 'مصروف الضريبة المؤجلة', 'Deferred Tax Expense', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8500'), 3, true);
  
  -- 6.6 خسائر أخرى (Other Losses)
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, is_main_account, allow_posting)
  VALUES ('8600', 'خسائر أخرى', 'Other Losses', expenses_type_id, expenses_id, 2, true, false);
  
  INSERT INTO chart_of_accounts (account_code, account_name_ar, account_name_en, account_type_id, parent_account_id, level, allow_posting)
  VALUES 
    ('8601', 'خسائر بيع أصول ثابتة', 'Loss on Disposal of Fixed Assets', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8600'), 3, true),
    ('8602', 'خسائر هبوط قيمة الأصول', 'Impairment Losses', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8600'), 3, true),
    ('8603', 'ديون معدومة', 'Bad Debts Written Off', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8600'), 3, true),
    ('8604', 'مخصص ديون مشكوك فيها', 'Provision for Doubtful Debts', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8600'), 3, true),
    ('8605', 'غرامات وجزاءات', 'Penalties and Fines', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8600'), 3, true),
    ('8606', 'تبرعات', 'Donations', expenses_type_id, (SELECT id FROM chart_of_accounts WHERE account_code = '8600'), 3, true);

END $$;

-- إدراج مراكز التكلفة الافتراضية
INSERT INTO cost_centers (code, name_ar, name_en, description) VALUES
  ('CC001', 'الإدارة العامة', 'General Administration', 'مركز تكلفة الإدارة العامة'),
  ('CC002', 'المبيعات', 'Sales Department', 'مركز تكلفة قسم المبيعات'),
  ('CC003', 'التسويق', 'Marketing Department', 'مركز تكلفة قسم التسويق'),
  ('CC004', 'الإنتاج', 'Production Department', 'مركز تكلفة قسم الإنتاج'),
  ('CC005', 'المشتريات', 'Procurement Department', 'مركز تكلفة قسم المشتريات'),
  ('CC006', 'الموارد البشرية', 'Human Resources', 'مركز تكلفة الموارد البشرية'),
  ('CC007', 'تقنية المعلومات', 'IT Department', 'مركز تكلفة تقنية المعلومات'),
  ('CC008', 'المالية والمحاسبة', 'Finance and Accounting', 'مركز تكلفة المالية'),
  ('CC009', 'خدمة العملاء', 'Customer Service', 'مركز تكلفة خدمة العملاء'),
  ('CC010', 'اللوجستيات', 'Logistics', 'مركز تكلفة اللوجستيات')
ON CONFLICT (code) DO NOTHING;
