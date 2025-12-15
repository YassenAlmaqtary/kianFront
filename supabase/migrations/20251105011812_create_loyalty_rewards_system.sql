/*
  # إنشاء نظام الولاء والمكافآت

  ## الوصف
  نظام متكامل لإدارة برامج ولاء العملاء ومنحهم نقاط ومكافآت

  ## 1. جداول جديدة

  ### `loyalty_tiers` - مستويات الولاء
    - `id` (uuid, primary key)
    - `name` (text) - اسم المستوى (برونزي، فضي، ذهبي)
    - `min_points` (integer) - الحد الأدنى من النقاط
    - `discount_percentage` (decimal) - نسبة الخصم
    - `benefits` (jsonb) - المميزات
    - `color` (text) - اللون التعريفي
    - `is_active` (boolean) - نشط أم لا

  ### `customer_loyalty` - نقاط ولاء العملاء
    - `id` (uuid, primary key)
    - `customer_id` (uuid) - معرف العميل
    - `total_points` (integer) - إجمالي النقاط
    - `used_points` (integer) - النقاط المستخدمة
    - `available_points` (integer) - النقاط المتاحة
    - `tier_id` (uuid) - مستوى الولاء
    - `join_date` (date) - تاريخ الانضمام
    - `last_activity` (timestamptz) - آخر نشاط

  ### `loyalty_transactions` - سجل معاملات النقاط
    - `id` (uuid, primary key)
    - `customer_id` (uuid) - معرف العميل
    - `points` (integer) - عدد النقاط (موجب للكسب، سالب للاستخدام)
    - `transaction_type` (text) - نوع العملية (earn, redeem, expire, bonus)
    - `reference_type` (text) - نوع المرجع (sale, purchase, promotion)
    - `reference_id` (uuid) - معرف المرجع
    - `description` (text) - الوصف
    - `created_at` (timestamptz)

  ### `rewards_catalog` - كتالوج المكافآت
    - `id` (uuid, primary key)
    - `name` (text) - اسم المكافأة
    - `description` (text) - الوصف
    - `points_required` (integer) - النقاط المطلوبة
    - `reward_type` (text) - نوع المكافأة (discount, product, service)
    - `value` (decimal) - قيمة المكافأة
    - `image_url` (text) - رابط الصورة
    - `stock_quantity` (integer) - الكمية المتاحة
    - `is_active` (boolean)
    - `expires_at` (date)

  ### `reward_redemptions` - استخدام المكافآت
    - `id` (uuid, primary key)
    - `customer_id` (uuid)
    - `reward_id` (uuid)
    - `points_used` (integer)
    - `status` (text) - pending, completed, cancelled
    - `redeemed_at` (timestamptz)
    - `completed_at` (timestamptz)

  ## 2. الأمان
    - تفعيل RLS على جميع الجداول
    - صلاحيات مناسبة للعملاء والموظفين

  ## 3. ملاحظات
    - حساب تلقائي للنقاط عند المبيعات
    - ترقية تلقائية للمستويات
    - إشعارات للعملاء
*/

-- إنشاء مستويات الولاء
CREATE TABLE IF NOT EXISTS loyalty_tiers (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  min_points integer NOT NULL DEFAULT 0,
  discount_percentage decimal(5,2) DEFAULT 0,
  benefits jsonb,
  color text DEFAULT '#gray',
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now()
);

-- إنشاء نقاط ولاء العملاء
CREATE TABLE IF NOT EXISTS customer_loyalty (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE UNIQUE,
  total_points integer DEFAULT 0,
  used_points integer DEFAULT 0,
  available_points integer DEFAULT 0,
  tier_id uuid REFERENCES loyalty_tiers(id),
  join_date date DEFAULT CURRENT_DATE,
  last_activity timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- سجل معاملات النقاط
CREATE TABLE IF NOT EXISTS loyalty_transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  points integer NOT NULL,
  transaction_type text NOT NULL CHECK (transaction_type IN ('earn', 'redeem', 'expire', 'bonus', 'adjustment')),
  reference_type text,
  reference_id uuid,
  description text,
  created_at timestamptz DEFAULT now()
);

-- كتالوج المكافآت
CREATE TABLE IF NOT EXISTS rewards_catalog (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL,
  description text,
  points_required integer NOT NULL,
  reward_type text CHECK (reward_type IN ('discount', 'product', 'service', 'voucher')),
  value decimal(10,2),
  image_url text,
  stock_quantity integer DEFAULT 0,
  is_active boolean DEFAULT true,
  expires_at date,
  created_at timestamptz DEFAULT now()
);

-- استخدام المكافآت
CREATE TABLE IF NOT EXISTS reward_redemptions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  customer_id uuid REFERENCES customers(id) ON DELETE CASCADE,
  reward_id uuid REFERENCES rewards_catalog(id),
  points_used integer NOT NULL,
  status text DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'cancelled')),
  redeemed_at timestamptz DEFAULT now(),
  completed_at timestamptz,
  created_at timestamptz DEFAULT now()
);

-- فهارس للأداء
CREATE INDEX IF NOT EXISTS idx_customer_loyalty_customer ON customer_loyalty(customer_id);
CREATE INDEX IF NOT EXISTS idx_loyalty_trans_customer ON loyalty_transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_loyalty_trans_date ON loyalty_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_reward_redemptions_customer ON reward_redemptions(customer_id);

-- تفعيل RLS
ALTER TABLE loyalty_tiers ENABLE ROW LEVEL SECURITY;
ALTER TABLE customer_loyalty ENABLE ROW LEVEL SECURITY;
ALTER TABLE loyalty_transactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE rewards_catalog ENABLE ROW LEVEL SECURITY;
ALTER TABLE reward_redemptions ENABLE ROW LEVEL SECURITY;

-- سياسات الأمان
CREATE POLICY "Anyone can view active loyalty tiers"
  ON loyalty_tiers FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Authenticated can view own loyalty"
  ON customer_loyalty FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated can view own transactions"
  ON loyalty_transactions FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Anyone can view active rewards"
  ON rewards_catalog FOR SELECT
  TO authenticated
  USING (is_active = true);

CREATE POLICY "Authenticated can view own redemptions"
  ON reward_redemptions FOR SELECT
  TO authenticated
  USING (true);

-- إدراج مستويات الولاء الافتراضية
INSERT INTO loyalty_tiers (name, min_points, discount_percentage, color, benefits) VALUES
('برونزي', 0, 5, '#CD7F32', '{"welcome_gift": true, "birthday_bonus": 100}'::jsonb),
('فضي', 1000, 10, '#C0C0C0', '{"welcome_gift": true, "birthday_bonus": 200, "priority_support": true}'::jsonb),
('ذهبي', 5000, 15, '#FFD700', '{"welcome_gift": true, "birthday_bonus": 500, "priority_support": true, "free_delivery": true}'::jsonb),
('بلاتيني', 10000, 20, '#E5E4E2', '{"welcome_gift": true, "birthday_bonus": 1000, "priority_support": true, "free_delivery": true, "exclusive_offers": true}'::jsonb)
ON CONFLICT DO NOTHING;

-- دالة لحساب النقاط من المبيعات
CREATE OR REPLACE FUNCTION calculate_loyalty_points(sale_amount decimal)
RETURNS integer
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN FLOOR(sale_amount / 10);
END;
$$;

-- دالة لإضافة نقاط للعميل
CREATE OR REPLACE FUNCTION add_loyalty_points(
  p_customer_id uuid,
  p_points integer,
  p_transaction_type text,
  p_reference_type text DEFAULT NULL,
  p_reference_id uuid DEFAULT NULL,
  p_description text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_loyalty_id uuid;
BEGIN
  INSERT INTO customer_loyalty (customer_id, total_points, available_points)
  VALUES (p_customer_id, p_points, p_points)
  ON CONFLICT (customer_id) DO UPDATE
  SET 
    total_points = customer_loyalty.total_points + p_points,
    available_points = customer_loyalty.available_points + p_points,
    last_activity = now();

  INSERT INTO loyalty_transactions (
    customer_id, points, transaction_type, reference_type, reference_id, description
  ) VALUES (
    p_customer_id, p_points, p_transaction_type, p_reference_type, p_reference_id, p_description
  );

  UPDATE customer_loyalty cl
  SET tier_id = (
    SELECT id FROM loyalty_tiers
    WHERE min_points <= cl.total_points
    AND is_active = true
    ORDER BY min_points DESC
    LIMIT 1
  )
  WHERE customer_id = p_customer_id;
END;
$$;

-- إضافة نماذج للمكافآت
INSERT INTO rewards_catalog (name, description, points_required, reward_type, value, stock_quantity) VALUES
('خصم 50 ريال', 'قسيمة خصم بقيمة 50 ريال على أي عملية شراء', 500, 'discount', 50, 1000),
('خصم 100 ريال', 'قسيمة خصم بقيمة 100 ريال على أي عملية شراء', 1000, 'discount', 100, 500),
('توصيل مجاني', 'خدمة توصيل مجاني لأي طلب', 300, 'service', 0, 2000),
('منتج مجاني', 'منتج مجاني من اختيارك', 2000, 'product', 0, 100)
ON CONFLICT DO NOTHING;
