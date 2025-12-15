/*
  # إصلاح Function Search Path المتبقية

  ## المشكلة
  3 functions لديها search_path mutable

  ## الحل
  إعادة إنشاء Functions بـ search_path آمن

  ## Functions المتأثرة
  - log_audit_event
  - add_loyalty_points
  - generate_recovery_codes
*/

-- log_audit_event
DROP FUNCTION IF EXISTS log_audit_event(text, text, jsonb, jsonb, text) CASCADE;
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

-- add_loyalty_points
DROP FUNCTION IF EXISTS add_loyalty_points(uuid, integer, text, uuid, text) CASCADE;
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
  v_tier_id uuid;
BEGIN
  SELECT points INTO v_current_points
  FROM customer_loyalty
  WHERE customer_id = p_customer_id;

  IF NOT FOUND THEN
    SELECT id INTO v_tier_id
    FROM loyalty_tiers
    WHERE min_points <= p_points
    ORDER BY min_points DESC
    LIMIT 1;

    INSERT INTO customer_loyalty (customer_id, points, tier_id)
    VALUES (p_customer_id, p_points, v_tier_id);
  ELSE
    SELECT id INTO v_tier_id
    FROM loyalty_tiers
    WHERE min_points <= (v_current_points + p_points)
    ORDER BY min_points DESC
    LIMIT 1;

    UPDATE customer_loyalty
    SET 
      points = points + p_points,
      tier_id = v_tier_id,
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

-- generate_recovery_codes
DROP FUNCTION IF EXISTS generate_recovery_codes(uuid) CASCADE;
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
