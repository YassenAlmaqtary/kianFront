/*
  # تطوير نظام المبيعات والمشتريات والمخزون المتكامل

  ## الجداول الجديدة

  ### 1. عروض الأسعار (price_quotes)
    - `id` (uuid, primary key)
    - `quote_number` (text, unique) - رقم العرض
    - `customer_id` (uuid) - العميل
    - `quote_date` (date) - تاريخ العرض
    - `valid_until` (date) - صالح حتى
    - `status` (text) - حالة العرض: draft, sent, accepted, rejected, expired
    - `subtotal` (numeric) - المجموع الفرعي
    - `tax_amount` (numeric) - الضريبة
    - `discount_amount` (numeric) - الخصم
    - `total_amount` (numeric) - الإجمالي
    - `notes` (text) - ملاحظات
    - `terms_conditions` (text) - الشروط والأحكام
    - `created_by` (uuid) - منشئ العرض
    - `created_at` (timestamptz) - تاريخ الإنشاء

  ### 2. بنود عروض الأسعار (quote_items)
    - `id` (uuid, primary key)
    - `quote_id` (uuid) - العرض
    - `product_id` (uuid) - المنتج
    - `quantity` (numeric) - الكمية
    - `unit_price` (numeric) - السعر
    - `tax_rate` (numeric) - نسبة الضريبة
    - `discount_rate` (numeric) - نسبة الخصم
    - `total` (numeric) - الإجمالي

  ### 3. الخصومات والعروض (discounts)
    - `id` (uuid, primary key)
    - `name` (text) - اسم العرض
    - `code` (text, unique) - كود الخصم
    - `discount_type` (text) - نوع الخصم: percentage, fixed
    - `discount_value` (numeric) - قيمة الخصم
    - `start_date` (date) - تاريخ البداية
    - `end_date` (date) - تاريخ النهاية
    - `min_purchase_amount` (numeric) - الحد الأدنى للشراء
    - `max_uses` (integer) - عدد مرات الاستخدام
    - `current_uses` (integer) - الاستخدامات الحالية
    - `is_active` (boolean) - نشط؟
    - `applicable_to` (text) - ينطبق على: all, categories, products
    - `created_at` (timestamptz)

  ### 4. طلبات التوريد (supply_requests)
    - `id` (uuid, primary key)
    - `request_number` (text, unique) - رقم الطلب
    - `supplier_id` (uuid) - المورد
    - `request_date` (date) - تاريخ الطلب
    - `required_date` (date) - التاريخ المطلوب
    - `status` (text) - الحالة: pending, approved, rejected, ordered
    - `priority` (text) - الأولوية: low, medium, high, urgent
    - `notes` (text) - ملاحظات
    - `requested_by` (uuid) - مقدم الطلب
    - `approved_by` (uuid) - الموافق
    - `created_at` (timestamptz)

  ### 5. بنود طلبات التوريد (supply_request_items)
    - `id` (uuid, primary key)
    - `request_id` (uuid) - الطلب
    - `product_id` (uuid) - المنتج
    - `requested_quantity` (numeric) - الكمية المطلوبة
    - `approved_quantity` (numeric) - الكمية المعتمدة
    - `estimated_price` (numeric) - السعر المتوقع
    - `notes` (text) - ملاحظات

  ### 6. تقييم الموردين (supplier_evaluations)
    - `id` (uuid, primary key)
    - `supplier_id` (uuid) - المورد
    - `evaluation_date` (date) - تاريخ التقييم
    - `quality_rating` (integer) - تقييم الجودة (1-5)
    - `delivery_rating` (integer) - تقييم التسليم (1-5)
    - `price_rating` (integer) - تقييم السعر (1-5)
    - `service_rating` (integer) - تقييم الخدمة (1-5)
    - `overall_rating` (numeric) - التقييم الإجمالي
    - `comments` (text) - تعليقات
    - `evaluated_by` (uuid) - المقيّم
    - `created_at` (timestamptz)

  ### 7. إدارة التوصيل (deliveries)
    - `id` (uuid, primary key)
    - `delivery_number` (text, unique) - رقم التوصيل
    - `invoice_id` (uuid) - الفاتورة
    - `customer_id` (uuid) - العميل
    - `delivery_date` (date) - تاريخ التوصيل
    - `delivery_address` (text) - عنوان التوصيل
    - `delivery_status` (text) - الحالة: pending, in_transit, delivered, failed
    - `driver_name` (text) - اسم السائق
    - `vehicle_number` (text) - رقم السيارة
    - `delivery_fee` (numeric) - رسوم التوصيل
    - `notes` (text) - ملاحظات
    - `delivered_at` (timestamptz) - وقت التسليم
    - `created_at` (timestamptz)

  ### 8. جرد المخزون (stock_counts)
    - `id` (uuid, primary key)
    - `count_number` (text, unique) - رقم الجرد
    - `warehouse_id` (uuid) - المستودع
    - `count_date` (date) - تاريخ الجرد
    - `status` (text) - الحالة: in_progress, completed, cancelled
    - `count_type` (text) - نوع الجرد: full, partial, cycle
    - `notes` (text) - ملاحظات
    - `counted_by` (uuid) - القائم بالجرد
    - `approved_by` (uuid) - الموافق
    - `created_at` (timestamptz)

  ### 9. بنود جرد المخزون (stock_count_items)
    - `id` (uuid, primary key)
    - `count_id` (uuid) - الجرد
    - `product_id` (uuid) - المنتج
    - `system_quantity` (numeric) - الكمية بالنظام
    - `counted_quantity` (numeric) - الكمية المجرودة
    - `variance` (numeric) - الفرق
    - `variance_value` (numeric) - قيمة الفرق
    - `notes` (text) - ملاحظات

  ### 10. تتبع الصلاحيات (product_batches)
    - `id` (uuid, primary key)
    - `product_id` (uuid) - المنتج
    - `batch_number` (text) - رقم الدفعة
    - `manufacturing_date` (date) - تاريخ الإنتاج
    - `expiry_date` (date) - تاريخ الانتهاء
    - `quantity` (numeric) - الكمية
    - `warehouse_id` (uuid) - المستودع
    - `is_expired` (boolean) - منتهي؟
    - `created_at` (timestamptz)

  ### 11. تنبيهات المخزون (stock_alerts)
    - `id` (uuid, primary key)
    - `product_id` (uuid) - المنتج
    - `warehouse_id` (uuid) - المستودع
    - `alert_type` (text) - نوع التنبيه: low_stock, out_of_stock, expiring_soon, expired
    - `alert_date` (timestamptz) - تاريخ التنبيه
    - `is_resolved` (boolean) - تم حله؟
    - `resolved_at` (timestamptz) - تاريخ الحل
    - `resolved_by` (uuid) - من حله

  ### 12. سجل أسعار المنتجات (product_price_history)
    - `id` (uuid, primary key)
    - `product_id` (uuid) - المنتج
    - `price_type` (text) - نوع السعر: cost, selling
    - `old_price` (numeric) - السعر القديم
    - `new_price` (numeric) - السعر الجديد
    - `change_reason` (text) - سبب التغيير
    - `effective_date` (date) - تاريخ التفعيل
    - `changed_by` (uuid) - من غيّر
    - `created_at` (timestamptz)

  ## الأمان
    - تفعيل RLS على جميع الجداول
    - سياسات الوصول للمستخدمين المصرح لهم فقط
*/

-- عروض الأسعار
CREATE TABLE IF NOT EXISTS price_quotes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_number text UNIQUE NOT NULL,
  customer_id uuid REFERENCES customers(id),
  quote_date date DEFAULT CURRENT_DATE,
  valid_until date,
  status text DEFAULT 'draft' CHECK (status IN ('draft', 'sent', 'accepted', 'rejected', 'expired')),
  subtotal numeric DEFAULT 0,
  tax_amount numeric DEFAULT 0,
  discount_amount numeric DEFAULT 0,
  total_amount numeric DEFAULT 0,
  notes text,
  terms_conditions text,
  created_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE price_quotes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view quotes"
  ON price_quotes FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create quotes"
  ON price_quotes FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update quotes"
  ON price_quotes FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- بنود عروض الأسعار
CREATE TABLE IF NOT EXISTS quote_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  quote_id uuid REFERENCES price_quotes(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id),
  quantity numeric NOT NULL,
  unit_price numeric NOT NULL,
  tax_rate numeric DEFAULT 0,
  discount_rate numeric DEFAULT 0,
  total numeric NOT NULL
);

ALTER TABLE quote_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view quote items"
  ON quote_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage quote items"
  ON quote_items FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- الخصومات والعروض
CREATE TABLE IF NOT EXISTS discounts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  code text UNIQUE,
  discount_type text NOT NULL CHECK (discount_type IN ('percentage', 'fixed')),
  discount_value numeric NOT NULL,
  start_date date NOT NULL,
  end_date date NOT NULL,
  min_purchase_amount numeric DEFAULT 0,
  max_uses integer,
  current_uses integer DEFAULT 0,
  is_active boolean DEFAULT true,
  applicable_to text DEFAULT 'all' CHECK (applicable_to IN ('all', 'categories', 'products')),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE discounts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view discounts"
  ON discounts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage discounts"
  ON discounts FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- طلبات التوريد
CREATE TABLE IF NOT EXISTS supply_requests (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_number text UNIQUE NOT NULL,
  supplier_id uuid REFERENCES suppliers(id),
  request_date date DEFAULT CURRENT_DATE,
  required_date date,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected', 'ordered')),
  priority text DEFAULT 'medium' CHECK (priority IN ('low', 'medium', 'high', 'urgent')),
  notes text,
  requested_by uuid REFERENCES profiles(id),
  approved_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE supply_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view supply requests"
  ON supply_requests FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage supply requests"
  ON supply_requests FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- بنود طلبات التوريد
CREATE TABLE IF NOT EXISTS supply_request_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  request_id uuid REFERENCES supply_requests(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id),
  requested_quantity numeric NOT NULL,
  approved_quantity numeric DEFAULT 0,
  estimated_price numeric DEFAULT 0,
  notes text
);

ALTER TABLE supply_request_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view supply request items"
  ON supply_request_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage supply request items"
  ON supply_request_items FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- تقييم الموردين
CREATE TABLE IF NOT EXISTS supplier_evaluations (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  supplier_id uuid REFERENCES suppliers(id),
  evaluation_date date DEFAULT CURRENT_DATE,
  quality_rating integer CHECK (quality_rating BETWEEN 1 AND 5),
  delivery_rating integer CHECK (delivery_rating BETWEEN 1 AND 5),
  price_rating integer CHECK (price_rating BETWEEN 1 AND 5),
  service_rating integer CHECK (service_rating BETWEEN 1 AND 5),
  overall_rating numeric,
  comments text,
  evaluated_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE supplier_evaluations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view evaluations"
  ON supplier_evaluations FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage evaluations"
  ON supplier_evaluations FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- إدارة التوصيل
CREATE TABLE IF NOT EXISTS deliveries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  delivery_number text UNIQUE NOT NULL,
  invoice_id uuid REFERENCES invoices(id),
  customer_id uuid REFERENCES customers(id),
  delivery_date date DEFAULT CURRENT_DATE,
  delivery_address text NOT NULL,
  delivery_status text DEFAULT 'pending' CHECK (delivery_status IN ('pending', 'in_transit', 'delivered', 'failed')),
  driver_name text,
  vehicle_number text,
  delivery_fee numeric DEFAULT 0,
  notes text,
  delivered_at timestamptz,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE deliveries ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view deliveries"
  ON deliveries FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage deliveries"
  ON deliveries FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- جرد المخزون
CREATE TABLE IF NOT EXISTS stock_counts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  count_number text UNIQUE NOT NULL,
  warehouse_id uuid REFERENCES warehouses(id),
  count_date date DEFAULT CURRENT_DATE,
  status text DEFAULT 'in_progress' CHECK (status IN ('in_progress', 'completed', 'cancelled')),
  count_type text DEFAULT 'full' CHECK (count_type IN ('full', 'partial', 'cycle')),
  notes text,
  counted_by uuid REFERENCES profiles(id),
  approved_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE stock_counts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view stock counts"
  ON stock_counts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage stock counts"
  ON stock_counts FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- بنود جرد المخزون
CREATE TABLE IF NOT EXISTS stock_count_items (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  count_id uuid REFERENCES stock_counts(id) ON DELETE CASCADE,
  product_id uuid REFERENCES products(id),
  system_quantity numeric DEFAULT 0,
  counted_quantity numeric DEFAULT 0,
  variance numeric GENERATED ALWAYS AS (counted_quantity - system_quantity) STORED,
  variance_value numeric DEFAULT 0,
  notes text
);

ALTER TABLE stock_count_items ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view stock count items"
  ON stock_count_items FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage stock count items"
  ON stock_count_items FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- تتبع الصلاحيات
CREATE TABLE IF NOT EXISTS product_batches (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id),
  batch_number text NOT NULL,
  manufacturing_date date,
  expiry_date date,
  quantity numeric NOT NULL DEFAULT 0,
  warehouse_id uuid REFERENCES warehouses(id),
  is_expired boolean DEFAULT false,
  created_at timestamptz DEFAULT now()
);

ALTER TABLE product_batches ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view batches"
  ON product_batches FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage batches"
  ON product_batches FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- تنبيهات المخزون
CREATE TABLE IF NOT EXISTS stock_alerts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id),
  warehouse_id uuid REFERENCES warehouses(id),
  alert_type text NOT NULL CHECK (alert_type IN ('low_stock', 'out_of_stock', 'expiring_soon', 'expired')),
  alert_date timestamptz DEFAULT now(),
  is_resolved boolean DEFAULT false,
  resolved_at timestamptz,
  resolved_by uuid REFERENCES profiles(id)
);

ALTER TABLE stock_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view alerts"
  ON stock_alerts FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can manage alerts"
  ON stock_alerts FOR ALL
  TO authenticated
  USING (true)
  WITH CHECK (true);

-- سجل أسعار المنتجات
CREATE TABLE IF NOT EXISTS product_price_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  product_id uuid REFERENCES products(id),
  price_type text NOT NULL CHECK (price_type IN ('cost', 'selling')),
  old_price numeric NOT NULL,
  new_price numeric NOT NULL,
  change_reason text,
  effective_date date DEFAULT CURRENT_DATE,
  changed_by uuid REFERENCES profiles(id),
  created_at timestamptz DEFAULT now()
);

ALTER TABLE product_price_history ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Authenticated users can view price history"
  ON product_price_history FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can create price history"
  ON product_price_history FOR INSERT
  TO authenticated
  WITH CHECK (true);

-- فهارس للأداء
CREATE INDEX IF NOT EXISTS idx_price_quotes_customer ON price_quotes(customer_id);
CREATE INDEX IF NOT EXISTS idx_price_quotes_status ON price_quotes(status);
CREATE INDEX IF NOT EXISTS idx_discounts_active ON discounts(is_active, start_date, end_date);
CREATE INDEX IF NOT EXISTS idx_supply_requests_supplier ON supply_requests(supplier_id);
CREATE INDEX IF NOT EXISTS idx_supply_requests_status ON supply_requests(status);
CREATE INDEX IF NOT EXISTS idx_deliveries_status ON deliveries(delivery_status);
CREATE INDEX IF NOT EXISTS idx_deliveries_date ON deliveries(delivery_date);
CREATE INDEX IF NOT EXISTS idx_stock_counts_warehouse ON stock_counts(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_product_batches_expiry ON product_batches(expiry_date);
CREATE INDEX IF NOT EXISTS idx_stock_alerts_unresolved ON stock_alerts(is_resolved, alert_type);
CREATE INDEX IF NOT EXISTS idx_price_history_product ON product_price_history(product_id, effective_date);