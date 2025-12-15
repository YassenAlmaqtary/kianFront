/*
  # حذف النسخ القديمة من الـ Functions

  ## المشكلة
  يوجد نسختان من كل function (قديمة وجديدة)

  ## الحل
  حذف النسخ القديمة فقط
*/

-- حذف النسخ القديمة بتحديد signature الكامل
DROP FUNCTION IF EXISTS public.log_audit_event(
  p_action text, 
  p_table_name text, 
  p_record_id text, 
  p_old_data jsonb, 
  p_new_data jsonb, 
  p_module text, 
  p_description text
) CASCADE;

DROP FUNCTION IF EXISTS public.add_loyalty_points(
  p_customer_id uuid, 
  p_points integer, 
  p_transaction_type text, 
  p_reference_type text, 
  p_reference_id uuid, 
  p_description text
) CASCADE;

DROP FUNCTION IF EXISTS public.generate_recovery_codes(
  user_uuid uuid, 
  count integer
) CASCADE;
