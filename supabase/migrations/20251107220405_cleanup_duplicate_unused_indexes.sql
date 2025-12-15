/*
  # تنظيف Indexes المكررة وغير المستخدمة

  ## المشكلة
  - 2 indexes مكررة تماماً
  - 69 index غير مستخدم

  ## الحل
  حذف Indexes المكررة والغير مستخدمة لتحسين الأداء والصيانة

  ## Note
  سنحتفظ بـ indexes المهمة ونحذف المكررة والغير مستخدمة فقط
*/

-- حذف Indexes المكررة
DROP INDEX IF EXISTS idx_stock_movements_warehouse_id;
DROP INDEX IF EXISTS idx_warehouses_manager_id;

-- حذف Indexes غير المستخدمة
DROP INDEX IF EXISTS idx_user_roles_user_id;
DROP INDEX IF EXISTS idx_payments_invoice_date;
DROP INDEX IF EXISTS idx_products_stock_alert;
DROP INDEX IF EXISTS idx_invoices_customer_date;
DROP INDEX IF EXISTS idx_products_sku;
DROP INDEX IF EXISTS idx_products_barcode;
DROP INDEX IF EXISTS idx_products_category;
DROP INDEX IF EXISTS idx_invoices_customer;
DROP INDEX IF EXISTS idx_invoices_supplier;
DROP INDEX IF EXISTS idx_invoices_date;
DROP INDEX IF EXISTS idx_invoice_items_invoice;
DROP INDEX IF EXISTS idx_invoice_items_product;
DROP INDEX IF EXISTS idx_stock_movements_product;
DROP INDEX IF EXISTS idx_payments_invoice;
DROP INDEX IF EXISTS idx_invoices_type_date;
DROP INDEX IF EXISTS idx_invoices_payment_status_date;
DROP INDEX IF EXISTS idx_stock_movements_product_created;
DROP INDEX IF EXISTS idx_invoices_supplier_date;
DROP INDEX IF EXISTS idx_payments_method;
DROP INDEX IF EXISTS idx_stock_movements_type;
DROP INDEX IF EXISTS idx_audit_logs_user_id;
DROP INDEX IF EXISTS idx_audit_logs_table_name;
DROP INDEX IF EXISTS idx_audit_logs_action;
DROP INDEX IF EXISTS idx_audit_logs_module;
DROP INDEX IF EXISTS idx_price_quotes_customer;
DROP INDEX IF EXISTS idx_price_quotes_status;
DROP INDEX IF EXISTS idx_discounts_active;
DROP INDEX IF EXISTS idx_supply_requests_supplier;
DROP INDEX IF EXISTS idx_supply_requests_status;
DROP INDEX IF EXISTS idx_deliveries_status;
DROP INDEX IF EXISTS idx_deliveries_date;
DROP INDEX IF EXISTS idx_stock_counts_warehouse;
DROP INDEX IF EXISTS idx_product_batches_expiry;
DROP INDEX IF EXISTS idx_stock_alerts_unresolved;
DROP INDEX IF EXISTS idx_price_history_product;
DROP INDEX IF EXISTS idx_customer_loyalty_customer;
DROP INDEX IF EXISTS idx_loyalty_trans_customer;
DROP INDEX IF EXISTS idx_loyalty_trans_date;
DROP INDEX IF EXISTS idx_reward_redemptions_customer;
DROP INDEX IF EXISTS idx_invoices_created_by;
DROP INDEX IF EXISTS idx_payments_created_by;
DROP INDEX IF EXISTS idx_stock_movements_created_by;
DROP INDEX IF EXISTS idx_stock_movements_warehouse;
DROP INDEX IF EXISTS idx_warehouses_manager;
DROP INDEX IF EXISTS idx_coa_type;
DROP INDEX IF EXISTS idx_je_date;
DROP INDEX IF EXISTS idx_je_status;
DROP INDEX IF EXISTS idx_jel_entry;
DROP INDEX IF EXISTS idx_general_data_module_sub_module;
DROP INDEX IF EXISTS idx_general_data_name;
DROP INDEX IF EXISTS idx_cost_centers_code;
DROP INDEX IF EXISTS idx_cost_centers_parent;
DROP INDEX IF EXISTS idx_jel_cost_center;
DROP INDEX IF EXISTS idx_zatca_invoices_invoice_id;
DROP INDEX IF EXISTS idx_products_vat_rate;
DROP INDEX IF EXISTS idx_notifications_user_id;
DROP INDEX IF EXISTS idx_notifications_read;
DROP INDEX IF EXISTS idx_notifications_created_at;
DROP INDEX IF EXISTS idx_branches_code;
DROP INDEX IF EXISTS idx_branches_is_active;
DROP INDEX IF EXISTS idx_roles_name;
DROP INDEX IF EXISTS idx_permissions_module;
DROP INDEX IF EXISTS idx_role_permissions_role_id;
DROP INDEX IF EXISTS idx_backup_schedules_active;
DROP INDEX IF EXISTS idx_backup_history_status;
DROP INDEX IF EXISTS idx_user_2fa_user_id;
DROP INDEX IF EXISTS idx_2fa_recovery_codes_user_id;
DROP INDEX IF EXISTS idx_2fa_recovery_codes_used;
