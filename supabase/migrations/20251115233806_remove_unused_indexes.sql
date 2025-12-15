/*
  # Remove Unused Database Indexes

  1. Overview
    - Removes 51 unused indexes identified by database performance analysis
    - These indexes consume storage and slow down INSERT/UPDATE/DELETE operations
    - No performance impact as they are not being used by queries

  2. Indexes Being Removed
    - Foreign key indexes (26 indexes with _fk suffix)
    - Regular foreign key indexes (25 indexes without _fk suffix)
    
  3. Performance Impact
    - Reduced storage consumption
    - Faster write operations (INSERT/UPDATE/DELETE)
    - No negative impact on query performance (indexes are unused)

  4. Safety
    - Uses DROP INDEX IF EXISTS to prevent errors
    - Only removes indexes explicitly identified as unused
    - Does not affect table structure or data
*/

-- Drop unused foreign key indexes (with _fk suffix)
DROP INDEX IF EXISTS idx_audit_logs_user_id_fk;
DROP INDEX IF EXISTS idx_chart_of_accounts_account_type_id_fk;
DROP INDEX IF EXISTS idx_cost_centers_parent_id_fk;
DROP INDEX IF EXISTS idx_invoice_items_invoice_id_fk;
DROP INDEX IF EXISTS idx_invoice_items_product_id_fk;
DROP INDEX IF EXISTS idx_invoices_created_by_fk;
DROP INDEX IF EXISTS idx_invoices_customer_id_fk;
DROP INDEX IF EXISTS idx_invoices_supplier_id_fk;
DROP INDEX IF EXISTS idx_journal_entry_lines_cost_center_id_fk;
DROP INDEX IF EXISTS idx_journal_entry_lines_journal_entry_id_fk;
DROP INDEX IF EXISTS idx_loyalty_transactions_customer_id_fk;
DROP INDEX IF EXISTS idx_notifications_user_id_fk;
DROP INDEX IF EXISTS idx_payments_created_by_fk;
DROP INDEX IF EXISTS idx_payments_invoice_id_fk;
DROP INDEX IF EXISTS idx_price_quotes_customer_id_fk;
DROP INDEX IF EXISTS idx_product_price_history_product_id_fk;
DROP INDEX IF EXISTS idx_products_category_id_fk;
DROP INDEX IF EXISTS idx_reward_redemptions_customer_id_fk;
DROP INDEX IF EXISTS idx_stock_counts_warehouse_id_fk;
DROP INDEX IF EXISTS idx_stock_movements_created_by_fk;
DROP INDEX IF EXISTS idx_stock_movements_product_id_fk;
DROP INDEX IF EXISTS idx_stock_movements_warehouse_id_fk;
DROP INDEX IF EXISTS idx_supply_requests_supplier_id_fk;
DROP INDEX IF EXISTS idx_twofa_recovery_codes_user_id_fk;
DROP INDEX IF EXISTS idx_warehouses_manager_id_fk;
DROP INDEX IF EXISTS idx_zatca_invoices_invoice_id_fk;

-- Drop other unused indexes
DROP INDEX IF EXISTS backup_history_created_by_idx;
DROP INDEX IF EXISTS backup_history_schedule_id_idx;
DROP INDEX IF EXISTS backup_schedules_created_by_idx;
DROP INDEX IF EXISTS branches_manager_id_idx;
DROP INDEX IF EXISTS customer_loyalty_tier_id_idx;
DROP INDEX IF EXISTS deliveries_customer_id_idx;
DROP INDEX IF EXISTS deliveries_invoice_id_idx;
DROP INDEX IF EXISTS journal_entries_created_by_idx;
DROP INDEX IF EXISTS price_quotes_created_by_idx;
DROP INDEX IF EXISTS product_batches_product_id_idx;
DROP INDEX IF EXISTS product_batches_warehouse_id_idx;
DROP INDEX IF EXISTS quote_items_product_id_idx;
DROP INDEX IF EXISTS quote_items_quote_id_idx;
DROP INDEX IF EXISTS reward_redemptions_reward_id_idx;
DROP INDEX IF EXISTS role_permissions_permission_id_idx;
DROP INDEX IF EXISTS stock_alerts_product_id_idx;
DROP INDEX IF EXISTS stock_alerts_warehouse_id_idx;
DROP INDEX IF EXISTS stock_count_items_count_id_idx;
DROP INDEX IF EXISTS stock_count_items_product_id_idx;
DROP INDEX IF EXISTS supplier_evaluations_supplier_id_idx;
DROP INDEX IF EXISTS supply_request_items_product_id_idx;
DROP INDEX IF EXISTS supply_request_items_request_id_idx;
DROP INDEX IF EXISTS user_roles_assigned_by_idx;
DROP INDEX IF EXISTS user_roles_branch_id_idx;
DROP INDEX IF EXISTS user_roles_role_id_idx;
