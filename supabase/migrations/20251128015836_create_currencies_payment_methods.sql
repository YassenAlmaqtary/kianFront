-- Create currencies table
CREATE TABLE IF NOT EXISTS currencies (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name text NOT NULL,
  symbol text NOT NULL,
  exchange_rate numeric(15, 6) NOT NULL DEFAULT 1.0,
  is_base boolean DEFAULT false,
  is_active boolean DEFAULT true,
  decimal_places integer DEFAULT 2,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Create payment_methods table
CREATE TABLE IF NOT EXISTS payment_methods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  code text UNIQUE NOT NULL,
  name_ar text NOT NULL,
  name_en text NOT NULL,
  type text NOT NULL CHECK (type IN ('cash', 'bank', 'card', 'check', 'transfer', 'other')),
  account_id uuid,
  is_active boolean DEFAULT true,
  requires_reference boolean DEFAULT false,
  configuration jsonb DEFAULT '{}'::jsonb,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Create exchange_rates_history table
CREATE TABLE IF NOT EXISTS exchange_rates_history (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  currency_id uuid REFERENCES currencies(id) ON DELETE CASCADE,
  rate numeric(15, 6) NOT NULL,
  effective_date date NOT NULL DEFAULT CURRENT_DATE,
  created_at timestamptz DEFAULT now(),
  created_by uuid REFERENCES auth.users(id)
);

-- Enable RLS
ALTER TABLE currencies ENABLE ROW LEVEL SECURITY;
ALTER TABLE payment_methods ENABLE ROW LEVEL SECURITY;
ALTER TABLE exchange_rates_history ENABLE ROW LEVEL SECURITY;

-- Currencies policies
CREATE POLICY "Users can view active currencies"
  ON currencies FOR SELECT
  TO authenticated
  USING (is_active = true OR created_by = auth.uid());

CREATE POLICY "Authorized users can insert currencies"
  ON currencies FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authorized users can update currencies"
  ON currencies FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- Payment methods policies
CREATE POLICY "Users can view active payment methods"
  ON payment_methods FOR SELECT
  TO authenticated
  USING (is_active = true OR created_by = auth.uid());

CREATE POLICY "Authorized users can insert payment methods"
  ON payment_methods FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

CREATE POLICY "Authorized users can update payment methods"
  ON payment_methods FOR UPDATE
  TO authenticated
  USING (auth.uid() IS NOT NULL)
  WITH CHECK (auth.uid() IS NOT NULL);

-- Exchange rates history policies
CREATE POLICY "Users can view exchange rates history"
  ON exchange_rates_history FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authorized users can insert exchange rates"
  ON exchange_rates_history FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() IS NOT NULL);

-- Create indexes
CREATE INDEX IF NOT EXISTS idx_currencies_code ON currencies(code);
CREATE INDEX IF NOT EXISTS idx_currencies_is_active ON currencies(is_active);
CREATE INDEX IF NOT EXISTS idx_payment_methods_code ON payment_methods(code);
CREATE INDEX IF NOT EXISTS idx_payment_methods_type ON payment_methods(type);
CREATE INDEX IF NOT EXISTS idx_payment_methods_is_active ON payment_methods(is_active);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_currency ON exchange_rates_history(currency_id);
CREATE INDEX IF NOT EXISTS idx_exchange_rates_date ON exchange_rates_history(effective_date);

-- Insert default currencies
INSERT INTO currencies (code, name, symbol, exchange_rate, is_base, is_active, decimal_places)
VALUES
  ('SAR', 'Saudi Riyal', 'ر.س', 1.0, true, true, 2),
  ('USD', 'US Dollar', '$', 3.75, false, true, 2),
  ('EUR', 'Euro', '€', 4.10, false, true, 2),
  ('GBP', 'British Pound', '£', 4.75, false, true, 2),
  ('AED', 'UAE Dirham', 'د.إ', 1.02, false, true, 2)
ON CONFLICT (code) DO NOTHING;

-- Insert default payment methods
INSERT INTO payment_methods (code, name_ar, name_en, type, is_active, requires_reference)
VALUES
  ('cash', 'نقدي', 'Cash', 'cash', true, false),
  ('bank_transfer', 'تحويل بنكي', 'Bank Transfer', 'bank', true, true),
  ('credit_card', 'بطاقة ائتمان', 'Credit Card', 'card', true, true),
  ('debit_card', 'بطاقة مدى', 'Deban Card', 'card', true, false),
  ('check', 'شيك', 'Check', 'check', true, true)
ON CONFLICT (code) DO NOTHING;