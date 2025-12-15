/*
  # إضافة نظام الضريبة المتكامل (ZATCA)
  
  ## الإضافات الجديدة
  
  ### 1. جدول إعدادات الشركة والضريبة
    - `company_settings` - إعدادات الشركة والضريبة
      - `id` (uuid, primary key)
      - `company_name_ar` (text) - اسم الشركة بالعربي
      - `company_name_en` (text) - اسم الشركة بالإنجليزي
      - `vat_number` (text) - الرقم الضريبي
      - `commercial_registration` (text) - السجل التجاري
      - `vat_rate` (decimal) - نسبة الضريبة الافتراضية
      - `vat_enabled` (boolean) - تفعيل الضريبة
      - `address_ar` (text) - العنوان بالعربي
      - `address_en` (text) - العنوان بالإنجليزي
      - `phone` (text) - رقم الهاتف
      - `email` (text) - البريد الإلكتروني
      - `created_at` (timestamptz)
      - `updated_at` (timestamptz)
  
  ### 2. جدول الفواتير الإلكترونية (ZATCA)
    - `zatca_invoices` - بيانات الفواتير الإلكترونية
      - `id` (uuid, primary key)
      - `invoice_id` (uuid) - ربط مع جدول الفواتير
      - `qr_code_data` (text) - بيانات QR Code
      - `invoice_hash` (text) - Hash الفاتورة
      - `previous_invoice_hash` (text) - Hash الفاتورة السابقة
      - `zatca_uuid` (text) - UUID زاتكا
      - `created_at` (timestamptz)
  
  ## الأمان
    - تفعيل RLS على جميع الجداول
    - سياسات للمستخدمين المصادق عليهم فقط
*/

-- جدول إعدادات الشركة والضريبة
CREATE TABLE IF NOT EXISTS company_settings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  company_name_ar text NOT NULL DEFAULT 'شركة كيان الإبداعية الحديثة',
  company_name_en text NOT NULL DEFAULT 'KAYAN Modern Creative Company',
  vat_number text NOT NULL DEFAULT '314348457400003',
  commercial_registration text DEFAULT '',
  vat_rate decimal(5,2) NOT NULL DEFAULT 15.00,
  vat_enabled boolean NOT NULL DEFAULT true,
  address_ar text DEFAULT 'المملكة العربية السعودية - جدة - حي الصفاء - شارع الشاكرين',
  address_en text DEFAULT 'Saudi Arabia - Jeddah - Al Safa District - Al Shakreen Street',
  phone text DEFAULT '+966 50 713 2413',
  email text DEFAULT 'info@kayan.com.sa',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- إدراج البيانات الافتراضية
INSERT INTO company_settings (id, company_name_ar, company_name_en, vat_number, vat_rate, vat_enabled)
VALUES (
  gen_random_uuid(),
  'شركة كيان الإبداعية الحديثة',
  'KAYAN Modern Creative Company',
  '314348457400003',
  15.00,
  true
)
ON CONFLICT (id) DO NOTHING;

-- جدول الفواتير الإلكترونية (ZATCA)
CREATE TABLE IF NOT EXISTS zatca_invoices (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  invoice_id uuid REFERENCES invoices(id) ON DELETE CASCADE,
  qr_code_data text NOT NULL,
  invoice_hash text NOT NULL,
  previous_invoice_hash text,
  zatca_uuid text,
  created_at timestamptz DEFAULT now()
);

-- إضافة عمود الضريبة لجدول المنتجات إذا لم يكن موجوداً
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'vat_rate'
  ) THEN
    ALTER TABLE products ADD COLUMN vat_rate decimal(5,2) DEFAULT 15.00;
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'products' AND column_name = 'vat_included'
  ) THEN
    ALTER TABLE products ADD COLUMN vat_included boolean DEFAULT false;
  END IF;
END $$;

-- إضافة عمود QR Code لجدول الفواتير
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_name = 'invoices' AND column_name = 'qr_code'
  ) THEN
    ALTER TABLE invoices ADD COLUMN qr_code text;
  END IF;
END $$;

-- تفعيل RLS
ALTER TABLE company_settings ENABLE ROW LEVEL SECURITY;
ALTER TABLE zatca_invoices ENABLE ROW LEVEL SECURITY;

-- سياسات company_settings
CREATE POLICY "المستخدمون يمكنهم قراءة إعدادات الشركة"
  ON company_settings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "المستخدمون يمكنهم تحديث إعدادات الشركة"
  ON company_settings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- سياسات zatca_invoices
CREATE POLICY "المستخدمون يمكنهم قراءة فواتير زاتكا"
  ON zatca_invoices FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "المستخدمون يمكنهم إدراج فواتير زاتكا"
  ON zatca_invoices FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "المستخدمون يمكنهم تحديث فواتير زاتكا"
  ON zatca_invoices FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- دالة لتحديث updated_at تلقائياً
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Trigger لتحديث updated_at
DROP TRIGGER IF EXISTS update_company_settings_updated_at ON company_settings;
CREATE TRIGGER update_company_settings_updated_at
  BEFORE UPDATE ON company_settings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- إنشاء index للأداء
CREATE INDEX IF NOT EXISTS idx_zatca_invoices_invoice_id ON zatca_invoices(invoice_id);
CREATE INDEX IF NOT EXISTS idx_products_vat_rate ON products(vat_rate);