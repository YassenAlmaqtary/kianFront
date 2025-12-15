/*
  # إصلاح Function Search Path Security (v2)

  ## المشكلة
  7 functions لديها search_path mutable مما يشكل ثغرة أمنية

  ## الحل
  حذف وإعادة إنشاء Functions بـ search_path ثابت

  ## Functions المتأثرة
  - log_audit_event
  - audit_trigger_func
  - calculate_loyalty_points
  - add_loyalty_points
  - update_account_balance
  - update_updated_at_column
  - generate_recovery_codes
*/

-- log_audit_event
DROP FUNCTION IF EXISTS log_audit_event(text, text, jsonb, jsonb, text);
CREATE FUNCTION log_audit_event(
  p_table_name text,
  p_action text,
  p_old_data jsonb DEFAULT NULL,
  p_new_data jsonb DEFAULT NULL,
  p_module text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  INSERT INTO audit_logs (
    user_id,
    table_name,
    action,
    old_data,
    new_data,
    module,
    created_at
  ) VALUES (
    auth.uid(),
    p_table_name,
    p_action,
    p_old_data,
    p_new_data,
    p_module,
    now()
  );
END;
$$;

-- audit_trigger_func
DROP FUNCTION IF EXISTS audit_trigger_func() CASCADE;
CREATE FUNCTION audit_trigger_func()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  old_data jsonb;
  new_data jsonb;
BEGIN
  IF (TG_OP = 'UPDATE') THEN
    old_data = to_jsonb(OLD);
    new_data = to_jsonb(NEW);
  ELSIF (TG_OP = 'DELETE') THEN
    old_data = to_jsonb(OLD);
  ELSIF (TG_OP = 'INSERT') THEN
    new_data = to_jsonb(NEW);
  END IF;

  INSERT INTO audit_logs (
    user_id,
    table_name,
    action,
    old_data,
    new_data,
    created_at
  ) VALUES (
    auth.uid(),
    TG_TABLE_NAME,
    TG_OP,
    old_data,
    new_data,
    now()
  );

  IF (TG_OP = 'DELETE') THEN
    RETURN OLD;
  ELSE
    RETURN NEW;
  END IF;
END;
$$;

-- calculate_loyalty_points
DROP FUNCTION IF EXISTS calculate_loyalty_points(numeric);
CREATE FUNCTION calculate_loyalty_points(invoice_total numeric)
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  RETURN floor(invoice_total / 10)::integer;
END;
$$;

-- add_loyalty_points
DROP FUNCTION IF EXISTS add_loyalty_points(uuid, integer, text, uuid, text);
CREATE FUNCTION add_loyalty_points(
  p_customer_id uuid,
  p_points integer,
  p_transaction_type text,
  p_reference_id uuid DEFAULT NULL,
  p_description text DEFAULT NULL
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_current_points integer;
BEGIN
  SELECT points INTO v_current_points
  FROM customer_loyalty
  WHERE customer_id = p_customer_id;

  IF NOT FOUND THEN
    INSERT INTO customer_loyalty (customer_id, points, tier_id)
    VALUES (p_customer_id, p_points, (SELECT id FROM loyalty_tiers WHERE min_points <= p_points ORDER BY min_points DESC LIMIT 1));
  ELSE
    UPDATE customer_loyalty
    SET 
      points = points + p_points,
      tier_id = (SELECT id FROM loyalty_tiers WHERE min_points <= (points + p_points) ORDER BY min_points DESC LIMIT 1),
      updated_at = now()
    WHERE customer_id = p_customer_id;
  END IF;

  INSERT INTO loyalty_transactions (
    customer_id,
    points,
    transaction_type,
    reference_id,
    description
  ) VALUES (
    p_customer_id,
    p_points,
    p_transaction_type,
    p_reference_id,
    p_description
  );
END;
$$;

-- update_account_balance
DROP FUNCTION IF EXISTS update_account_balance() CASCADE;
CREATE FUNCTION update_account_balance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  IF (TG_OP = 'INSERT') THEN
    UPDATE chart_of_accounts
    SET 
      balance = balance + NEW.debit - NEW.credit,
      updated_at = now()
    WHERE id = NEW.account_id;
  ELSIF (TG_OP = 'UPDATE') THEN
    UPDATE chart_of_accounts
    SET 
      balance = balance - (OLD.debit - OLD.credit) + (NEW.debit - NEW.credit),
      updated_at = now()
    WHERE id = NEW.account_id;
  ELSIF (TG_OP = 'DELETE') THEN
    UPDATE chart_of_accounts
    SET 
      balance = balance - (OLD.debit - OLD.credit),
      updated_at = now()
    WHERE id = OLD.account_id;
  END IF;

  RETURN NEW;
END;
$$;

-- update_updated_at_column
DROP FUNCTION IF EXISTS update_updated_at_column() CASCADE;
CREATE FUNCTION update_updated_at_column()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

-- generate_recovery_codes
DROP FUNCTION IF EXISTS generate_recovery_codes(uuid);
CREATE FUNCTION generate_recovery_codes(p_user_id uuid)
RETURNS TABLE(code text)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
DECLARE
  v_code text;
  i integer;
BEGIN
  DELETE FROM twofa_recovery_codes WHERE user_id = p_user_id;

  FOR i IN 1..10 LOOP
    v_code := encode(gen_random_bytes(6), 'hex');
    
    INSERT INTO twofa_recovery_codes (user_id, code)
    VALUES (p_user_id, v_code);
    
    RETURN QUERY SELECT v_code;
  END LOOP;
END;
$$;

-- إعادة إنشاء triggers المحذوفة
DO $$
BEGIN
  -- update_account_balance triggers
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_account_balance_trigger' AND tgrelid = 'journal_entry_lines'::regclass) THEN
    CREATE TRIGGER update_account_balance_trigger
      AFTER INSERT OR UPDATE OR DELETE ON journal_entry_lines
      FOR EACH ROW
      EXECUTE FUNCTION update_account_balance();
  END IF;

  -- update_updated_at_column triggers (على الجداول الرئيسية)
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_profiles_updated_at' AND tgrelid = 'profiles'::regclass) THEN
    CREATE TRIGGER update_profiles_updated_at
      BEFORE UPDATE ON profiles
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_customers_updated_at' AND tgrelid = 'customers'::regclass) THEN
    CREATE TRIGGER update_customers_updated_at
      BEFORE UPDATE ON customers
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_suppliers_updated_at' AND tgrelid = 'suppliers'::regclass) THEN
    CREATE TRIGGER update_suppliers_updated_at
      BEFORE UPDATE ON suppliers
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_products_updated_at' AND tgrelid = 'products'::regclass) THEN
    CREATE TRIGGER update_products_updated_at
      BEFORE UPDATE ON products
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;

  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'update_invoices_updated_at' AND tgrelid = 'invoices'::regclass) THEN
    CREATE TRIGGER update_invoices_updated_at
      BEFORE UPDATE ON invoices
      FOR EACH ROW
      EXECUTE FUNCTION update_updated_at_column();
  END IF;
END $$;
