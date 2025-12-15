/*
  # نظام المحاسبة المتكامل - القيد المزدوج الكامل
  
  ## المعايير المطبقة:
  - IFRS (International Financial Reporting Standards)
  - SOCPA (Saudi Organization for Certified Public Accountants)
  - GAAP (Generally Accepted Accounting Principles)
  
  ## الجداول الجديدة:
  
  ### 1. دليل الحسابات المتقدم
  - `chart_of_accounts_advanced` - دليل حسابات شامل متوافق مع IFRS/SOCPA
  
  ### 2. القيود المحاسبية
  - `journal_entries` - القيود اليومية
  - `journal_entry_lines` - تفاصيل القيود (مدين/دائن)
  
  ### 3. الفترات المالية
  - `fiscal_periods` - السنوات والفترات المالية
  - `period_closures` - إغلاق الفترات المالية
  
  ### 4. التقارير المالية
  - `trial_balance` - ميزان المراجعة
  - `financial_statements` - القوائم المالية
  
  ## الأمان:
  - تفعيل RLS على جميع الجداول
  - سياسات صارمة للمستخدمين المصرح لهم
*/

-- ==========================================
-- 1. دليل الحسابات المتقدم (IFRS/SOCPA)
-- ==========================================

CREATE TABLE IF NOT EXISTS chart_of_accounts_advanced (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  account_code text NOT NULL,
  account_name_ar text NOT NULL,
  account_name_en text NOT NULL,
  account_type text NOT NULL CHECK (account_type IN (
    'ASSET', 'LIABILITY', 'EQUITY', 'REVENUE', 'EXPENSE', 'COST_OF_SALES'
  )),
  account_subtype text NOT NULL CHECK (account_subtype IN (
    -- Assets
    'CURRENT_ASSET', 'NON_CURRENT_ASSET', 'FIXED_ASSET', 'INTANGIBLE_ASSET',
    'CASH_AND_CASH_EQUIVALENTS', 'ACCOUNTS_RECEIVABLE', 'INVENTORY',
    'PREPAID_EXPENSES', 'INVESTMENTS', 'PROPERTY_PLANT_EQUIPMENT',
    -- Liabilities
    'CURRENT_LIABILITY', 'NON_CURRENT_LIABILITY', 'ACCOUNTS_PAYABLE',
    'ACCRUED_EXPENSES', 'SHORT_TERM_LOANS', 'LONG_TERM_LOANS',
    'DEFERRED_REVENUE', 'TAX_PAYABLE',
    -- Equity
    'SHARE_CAPITAL', 'RETAINED_EARNINGS', 'RESERVES', 'DRAWINGS',
    -- Revenue
    'SALES_REVENUE', 'SERVICE_REVENUE', 'OTHER_INCOME', 'INTEREST_INCOME',
    -- Expense
    'OPERATING_EXPENSE', 'ADMINISTRATIVE_EXPENSE', 'SELLING_EXPENSE',
    'FINANCIAL_EXPENSE', 'DEPRECIATION', 'AMORTIZATION',
    -- Cost of Sales
    'DIRECT_COST', 'INDIRECT_COST', 'PURCHASE_COST'
  )),
  parent_account_id uuid REFERENCES chart_of_accounts_advanced(id),
  level integer NOT NULL DEFAULT 1,
  is_active boolean DEFAULT true,
  is_system_account boolean DEFAULT false,
  allow_transactions boolean DEFAULT true,
  currency_code text DEFAULT 'SAR',
  balance_type text NOT NULL CHECK (balance_type IN ('DEBIT', 'CREDIT')),
  opening_balance decimal(15,2) DEFAULT 0,
  current_balance decimal(15,2) DEFAULT 0,
  description_ar text,
  description_en text,
  tax_applicable boolean DEFAULT false,
  reconciliation_required boolean DEFAULT false,
  created_by uuid REFERENCES auth.users(id),
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, account_code)
);

-- ==========================================
-- 2. الفترات المالية
-- ==========================================

CREATE TABLE IF NOT EXISTS fiscal_periods (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  period_name text NOT NULL,
  period_type text NOT NULL CHECK (period_type IN ('MONTHLY', 'QUARTERLY', 'YEARLY')),
  start_date date NOT NULL,
  end_date date NOT NULL,
  fiscal_year integer NOT NULL,
  is_closed boolean DEFAULT false,
  closed_by uuid REFERENCES auth.users(id),
  closed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, start_date, end_date)
);

-- ==========================================
-- 3. القيود اليومية (Journal Entries)
-- ==========================================

CREATE TABLE IF NOT EXISTS journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  entry_number text NOT NULL,
  entry_date date NOT NULL,
  fiscal_period_id uuid REFERENCES fiscal_periods(id),
  entry_type text NOT NULL CHECK (entry_type IN (
    'OPENING', 'REGULAR', 'ADJUSTMENT', 'CLOSING', 'REVERSING'
  )),
  reference_type text CHECK (reference_type IN (
    'INVOICE', 'PAYMENT', 'RECEIPT', 'PURCHASE', 'EXPENSE', 'MANUAL', 'SYSTEM'
  )),
  reference_id uuid,
  description_ar text NOT NULL,
  description_en text,
  total_debit decimal(15,2) NOT NULL DEFAULT 0,
  total_credit decimal(15,2) NOT NULL DEFAULT 0,
  status text NOT NULL DEFAULT 'DRAFT' CHECK (status IN (
    'DRAFT', 'POSTED', 'APPROVED', 'REVERSED', 'VOIDED'
  )),
  is_balanced boolean GENERATED ALWAYS AS (total_debit = total_credit) STORED,
  approved_by uuid REFERENCES auth.users(id),
  approved_at timestamptz,
  posted_by uuid REFERENCES auth.users(id),
  posted_at timestamptz,
  reversed_by uuid REFERENCES auth.users(id),
  reversed_at timestamptz,
  reversal_entry_id uuid REFERENCES journal_entries(id),
  notes text,
  created_by uuid REFERENCES auth.users(id),
  updated_by uuid REFERENCES auth.users(id),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT check_balanced CHECK (total_debit = total_credit OR status = 'DRAFT'),
  UNIQUE(tenant_id, entry_number)
);

-- ==========================================
-- 4. تفاصيل القيود (Journal Entry Lines)
-- ==========================================

CREATE TABLE IF NOT EXISTS journal_entry_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  journal_entry_id uuid NOT NULL REFERENCES journal_entries(id) ON DELETE CASCADE,
  line_number integer NOT NULL,
  account_id uuid NOT NULL REFERENCES chart_of_accounts_advanced(id),
  debit_amount decimal(15,2) DEFAULT 0,
  credit_amount decimal(15,2) DEFAULT 0,
  description_ar text,
  description_en text,
  cost_center text,
  project_code text,
  currency_code text DEFAULT 'SAR',
  exchange_rate decimal(10,4) DEFAULT 1.0000,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT check_debit_or_credit CHECK (
    (debit_amount > 0 AND credit_amount = 0) OR 
    (credit_amount > 0 AND debit_amount = 0)
  ),
  UNIQUE(journal_entry_id, line_number)
);

-- ==========================================
-- 5. إغلاق الفترات المالية
-- ==========================================

CREATE TABLE IF NOT EXISTS period_closures (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  fiscal_period_id uuid NOT NULL REFERENCES fiscal_periods(id),
  closure_type text NOT NULL CHECK (closure_type IN ('SOFT_CLOSE', 'HARD_CLOSE')),
  retained_earnings_account_id uuid REFERENCES chart_of_accounts_advanced(id),
  closing_entry_id uuid REFERENCES journal_entries(id),
  net_income decimal(15,2) DEFAULT 0,
  closed_by uuid REFERENCES auth.users(id),
  closed_at timestamptz DEFAULT now(),
  notes text,
  created_at timestamptz DEFAULT now()
);

-- ==========================================
-- 6. ميزان المراجعة (Trial Balance)
-- ==========================================

CREATE TABLE IF NOT EXISTS trial_balance (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  account_id uuid NOT NULL REFERENCES chart_of_accounts_advanced(id),
  fiscal_period_id uuid REFERENCES fiscal_periods(id),
  as_of_date date NOT NULL,
  opening_balance_debit decimal(15,2) DEFAULT 0,
  opening_balance_credit decimal(15,2) DEFAULT 0,
  period_debit decimal(15,2) DEFAULT 0,
  period_credit decimal(15,2) DEFAULT 0,
  closing_balance_debit decimal(15,2) DEFAULT 0,
  closing_balance_credit decimal(15,2) DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  UNIQUE(tenant_id, account_id, as_of_date)
);

-- ==========================================
-- 7. القوائم المالية
-- ==========================================

CREATE TABLE IF NOT EXISTS financial_statements (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  tenant_id uuid NOT NULL,
  statement_type text NOT NULL CHECK (statement_type IN (
    'BALANCE_SHEET', 'INCOME_STATEMENT', 'CASH_FLOW', 'CHANGES_IN_EQUITY'
  )),
  fiscal_period_id uuid REFERENCES fiscal_periods(id),
  statement_date date NOT NULL,
  data jsonb NOT NULL,
  notes text,
  generated_by uuid REFERENCES auth.users(id),
  generated_at timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now()
);

-- ==========================================
-- Indexes للأداء
-- ==========================================

CREATE INDEX IF NOT EXISTS idx_coa_tenant ON chart_of_accounts_advanced(tenant_id);
CREATE INDEX IF NOT EXISTS idx_coa_code ON chart_of_accounts_advanced(account_code);
CREATE INDEX IF NOT EXISTS idx_coa_type ON chart_of_accounts_advanced(account_type);
CREATE INDEX IF NOT EXISTS idx_coa_parent ON chart_of_accounts_advanced(parent_account_id);

CREATE INDEX IF NOT EXISTS idx_fiscal_periods_tenant ON fiscal_periods(tenant_id);
CREATE INDEX IF NOT EXISTS idx_fiscal_periods_dates ON fiscal_periods(start_date, end_date);

CREATE INDEX IF NOT EXISTS idx_journal_entries_tenant ON journal_entries(tenant_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_date ON journal_entries(entry_date);
CREATE INDEX IF NOT EXISTS idx_journal_entries_status ON journal_entries(status);
CREATE INDEX IF NOT EXISTS idx_journal_entries_reference ON journal_entries(reference_type, reference_id);

CREATE INDEX IF NOT EXISTS idx_journal_lines_entry ON journal_entry_lines(journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_lines_account ON journal_entry_lines(account_id);

CREATE INDEX IF NOT EXISTS idx_trial_balance_tenant ON trial_balance(tenant_id);
CREATE INDEX IF NOT EXISTS idx_trial_balance_account ON trial_balance(account_id);
CREATE INDEX IF NOT EXISTS idx_trial_balance_date ON trial_balance(as_of_date);

-- ==========================================
-- RLS Policies
-- ==========================================

ALTER TABLE chart_of_accounts_advanced ENABLE ROW LEVEL SECURITY;
ALTER TABLE fiscal_periods ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE journal_entry_lines ENABLE ROW LEVEL SECURITY;
ALTER TABLE period_closures ENABLE ROW LEVEL SECURITY;
ALTER TABLE trial_balance ENABLE ROW LEVEL SECURITY;
ALTER TABLE financial_statements ENABLE ROW LEVEL SECURITY;

-- Policies for chart_of_accounts_advanced
CREATE POLICY "Users can view COA for their tenant"
  ON chart_of_accounts_advanced FOR SELECT
  TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()));

CREATE POLICY "Users can manage COA for their tenant"
  ON chart_of_accounts_advanced FOR ALL
  TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()))
  WITH CHECK (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()));

-- Policies for journal_entries
CREATE POLICY "Users can view journal entries for their tenant"
  ON journal_entries FOR SELECT
  TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()));

CREATE POLICY "Users can manage journal entries for their tenant"
  ON journal_entries FOR ALL
  TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()))
  WITH CHECK (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()));

-- Policies for journal_entry_lines
CREATE POLICY "Users can view journal lines for their tenant"
  ON journal_entry_lines FOR SELECT
  TO authenticated
  USING (journal_entry_id IN (
    SELECT id FROM journal_entries 
    WHERE tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid())
  ));

CREATE POLICY "Users can manage journal lines"
  ON journal_entry_lines FOR ALL
  TO authenticated
  USING (journal_entry_id IN (
    SELECT id FROM journal_entries 
    WHERE tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid())
  ))
  WITH CHECK (journal_entry_id IN (
    SELECT id FROM journal_entries 
    WHERE tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid())
  ));

-- Similar policies for other tables...
CREATE POLICY "Users can view fiscal periods"
  ON fiscal_periods FOR SELECT
  TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()));

CREATE POLICY "Users can view trial balance"
  ON trial_balance FOR SELECT
  TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()));

CREATE POLICY "Users can view financial statements"
  ON financial_statements FOR SELECT
  TO authenticated
  USING (tenant_id IN (SELECT tenant_id FROM user_tenants WHERE user_id = auth.uid()));

-- ==========================================
-- دالة لحساب رصيد الحساب
-- ==========================================

CREATE OR REPLACE FUNCTION calculate_account_balance(
  p_account_id uuid,
  p_as_of_date date DEFAULT CURRENT_DATE
)
RETURNS decimal(15,2) AS $$
DECLARE
  v_balance decimal(15,2);
  v_balance_type text;
  v_debit_total decimal(15,2);
  v_credit_total decimal(15,2);
BEGIN
  -- Get account balance type
  SELECT balance_type INTO v_balance_type
  FROM chart_of_accounts_advanced
  WHERE id = p_account_id;
  
  -- Calculate totals
  SELECT 
    COALESCE(SUM(jel.debit_amount), 0),
    COALESCE(SUM(jel.credit_amount), 0)
  INTO v_debit_total, v_credit_total
  FROM journal_entry_lines jel
  JOIN journal_entries je ON je.id = jel.journal_entry_id
  WHERE jel.account_id = p_account_id
    AND je.entry_date <= p_as_of_date
    AND je.status = 'POSTED';
  
  -- Calculate balance based on type
  IF v_balance_type = 'DEBIT' THEN
    v_balance := v_debit_total - v_credit_total;
  ELSE
    v_balance := v_credit_total - v_debit_total;
  END IF;
  
  RETURN v_balance;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- دالة لإنشاء قيد محاسبي تلقائي من فاتورة
-- ==========================================

CREATE OR REPLACE FUNCTION create_journal_entry_from_invoice(
  p_invoice_id uuid
)
RETURNS uuid AS $$
DECLARE
  v_entry_id uuid;
  v_invoice record;
  v_tenant_id uuid;
  v_entry_number text;
  v_ar_account_id uuid;
  v_sales_account_id uuid;
  v_vat_account_id uuid;
BEGIN
  -- Get invoice details
  SELECT * INTO v_invoice FROM invoices WHERE id = p_invoice_id;
  
  -- Get tenant_id (assuming single tenant for now)
  v_tenant_id := '00000000-0000-0000-0000-000000000000'::uuid;
  
  -- Generate entry number
  v_entry_number := 'JE-INV-' || to_char(now(), 'YYYYMMDD-HH24MISS');
  
  -- Get account IDs (these should be configurable)
  SELECT id INTO v_ar_account_id FROM chart_of_accounts_advanced 
  WHERE account_code = '1120' AND tenant_id = v_tenant_id LIMIT 1;
  
  SELECT id INTO v_sales_account_id FROM chart_of_accounts_advanced 
  WHERE account_code = '4100' AND tenant_id = v_tenant_id LIMIT 1;
  
  SELECT id INTO v_vat_account_id FROM chart_of_accounts_advanced 
  WHERE account_code = '2110' AND tenant_id = v_tenant_id LIMIT 1;
  
  -- Create journal entry
  INSERT INTO journal_entries (
    tenant_id, entry_number, entry_date, entry_type, reference_type, reference_id,
    description_ar, total_debit, total_credit, status
  ) VALUES (
    v_tenant_id, v_entry_number, v_invoice.invoice_date, 'REGULAR', 'INVOICE', p_invoice_id,
    'قيد فاتورة مبيعات رقم ' || v_invoice.invoice_number,
    v_invoice.total_amount, v_invoice.total_amount, 'POSTED'
  ) RETURNING id INTO v_entry_id;
  
  -- Debit: Accounts Receivable
  INSERT INTO journal_entry_lines (
    journal_entry_id, line_number, account_id, debit_amount, description_ar
  ) VALUES (
    v_entry_id, 1, v_ar_account_id, v_invoice.total_amount, 
    'مدين ذمم العملاء'
  );
  
  -- Credit: Sales Revenue
  INSERT INTO journal_entry_lines (
    journal_entry_id, line_number, account_id, credit_amount, description_ar
  ) VALUES (
    v_entry_id, 2, v_sales_account_id, v_invoice.subtotal, 
    'دائن إيرادات المبيعات'
  );
  
  -- Credit: VAT Payable
  INSERT INTO journal_entry_lines (
    journal_entry_id, line_number, account_id, credit_amount, description_ar
  ) VALUES (
    v_entry_id, 3, v_vat_account_id, v_invoice.tax_amount, 
    'دائن ضريبة القيمة المضافة'
  );
  
  RETURN v_entry_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ==========================================
-- Triggers
-- ==========================================

CREATE OR REPLACE FUNCTION update_journal_entry_totals()
RETURNS TRIGGER AS $$
BEGIN
  UPDATE journal_entries
  SET 
    total_debit = (SELECT COALESCE(SUM(debit_amount), 0) FROM journal_entry_lines WHERE journal_entry_id = NEW.journal_entry_id),
    total_credit = (SELECT COALESCE(SUM(credit_amount), 0) FROM journal_entry_lines WHERE journal_entry_id = NEW.journal_entry_id),
    updated_at = now()
  WHERE id = NEW.journal_entry_id;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_journal_totals
AFTER INSERT OR UPDATE OR DELETE ON journal_entry_lines
FOR EACH ROW
EXECUTE FUNCTION update_journal_entry_totals();
