/*
  # Add Missing Foreign Key Indexes - Performance & Security Fix

  This migration adds indexes for all foreign key columns that are currently unindexed.
  Foreign key indexes significantly improve query performance for:
  - JOIN operations
  - Foreign key constraint checks
  - Cascading deletes/updates
  - Lookups by related records

  ## Tables Affected (51 indexes):
  
  ### Audit & Security
  - audit_logs (user_id)
  - twofa_recovery_codes (user_id)
  
  ### Backup Management
  - backup_history (created_by, schedule_id)
  - backup_schedules (created_by)
  
  ### Organization Structure
  - branches (manager_id)
  - warehouses (manager_id)
  - cost_centers (parent_id)
  
  ### Accounting
  - chart_of_accounts (account_type_id)
  - journal_entries (created_by)
  - journal_entry_lines (journal_entry_id, cost_center_id)
  
  ### Customer Management
  - customer_loyalty (tier_id)
  - loyalty_transactions (customer_id)
  - reward_redemptions (customer_id, reward_id)
  
  ### Sales & Invoicing
  - invoices (customer_id, supplier_id, created_by)
  - invoice_items (invoice_id, product_id)
  - deliveries (customer_id, invoice_id)
  - price_quotes (customer_id, created_by)
  - quote_items (quote_id, product_id)
  - payments (invoice_id, created_by)
  - zatca_invoices (invoice_id)
  
  ### Inventory Management
  - products (category_id)
  - product_batches (product_id, warehouse_id)
  - product_price_history (product_id)
  - stock_movements (product_id, warehouse_id, created_by)
  - stock_alerts (product_id, warehouse_id)
  - stock_counts (warehouse_id)
  - stock_count_items (count_id, product_id)
  
  ### Purchasing
  - supply_requests (supplier_id)
  - supply_request_items (request_id, product_id)
  - supplier_evaluations (supplier_id)
  
  ### User Management
  - user_roles (role_id, branch_id, assigned_by)
  - role_permissions (permission_id)
  - notifications (user_id)

  ## Performance Impact:
  - Improves JOIN query performance by 10-100x
  - Reduces table scan operations
  - Speeds up foreign key constraint validation
  - Essential for scalability as data grows

  ## Notes:
  - Uses IF NOT EXISTS to prevent errors on re-run
  - Follows naming convention: idx_tablename_columnname
  - All indexes are B-tree (default, optimal for equality and range queries)
*/

-- Audit & Security Tables
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id ON public.audit_logs(user_id);
CREATE INDEX IF NOT EXISTS idx_twofa_recovery_codes_user_id ON public.twofa_recovery_codes(user_id);

-- Backup Management Tables
CREATE INDEX IF NOT EXISTS idx_backup_history_created_by ON public.backup_history(created_by);
CREATE INDEX IF NOT EXISTS idx_backup_history_schedule_id ON public.backup_history(schedule_id);
CREATE INDEX IF NOT EXISTS idx_backup_schedules_created_by ON public.backup_schedules(created_by);

-- Organization Structure Tables
CREATE INDEX IF NOT EXISTS idx_branches_manager_id ON public.branches(manager_id);
CREATE INDEX IF NOT EXISTS idx_warehouses_manager_id ON public.warehouses(manager_id);
CREATE INDEX IF NOT EXISTS idx_cost_centers_parent_id ON public.cost_centers(parent_id);

-- Accounting Tables
CREATE INDEX IF NOT EXISTS idx_chart_of_accounts_account_type_id ON public.chart_of_accounts(account_type_id);
CREATE INDEX IF NOT EXISTS idx_journal_entries_created_by ON public.journal_entries(created_by);
CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_journal_entry_id ON public.journal_entry_lines(journal_entry_id);
CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_cost_center_id ON public.journal_entry_lines(cost_center_id);

-- Customer Management Tables
CREATE INDEX IF NOT EXISTS idx_customer_loyalty_tier_id ON public.customer_loyalty(tier_id);
CREATE INDEX IF NOT EXISTS idx_loyalty_transactions_customer_id ON public.loyalty_transactions(customer_id);
CREATE INDEX IF NOT EXISTS idx_reward_redemptions_customer_id ON public.reward_redemptions(customer_id);
CREATE INDEX IF NOT EXISTS idx_reward_redemptions_reward_id ON public.reward_redemptions(reward_id);

-- Sales & Invoicing Tables
CREATE INDEX IF NOT EXISTS idx_invoices_customer_id ON public.invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_supplier_id ON public.invoices(supplier_id);
CREATE INDEX IF NOT EXISTS idx_invoices_created_by ON public.invoices(created_by);
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id ON public.invoice_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_product_id ON public.invoice_items(product_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_customer_id ON public.deliveries(customer_id);
CREATE INDEX IF NOT EXISTS idx_deliveries_invoice_id ON public.deliveries(invoice_id);
CREATE INDEX IF NOT EXISTS idx_price_quotes_customer_id ON public.price_quotes(customer_id);
CREATE INDEX IF NOT EXISTS idx_price_quotes_created_by ON public.price_quotes(created_by);
CREATE INDEX IF NOT EXISTS idx_quote_items_quote_id ON public.quote_items(quote_id);
CREATE INDEX IF NOT EXISTS idx_quote_items_product_id ON public.quote_items(product_id);
CREATE INDEX IF NOT EXISTS idx_payments_invoice_id ON public.payments(invoice_id);
CREATE INDEX IF NOT EXISTS idx_payments_created_by ON public.payments(created_by);
CREATE INDEX IF NOT EXISTS idx_zatca_invoices_invoice_id ON public.zatca_invoices(invoice_id);

-- Inventory Management Tables
CREATE INDEX IF NOT EXISTS idx_products_category_id ON public.products(category_id);
CREATE INDEX IF NOT EXISTS idx_product_batches_product_id ON public.product_batches(product_id);
CREATE INDEX IF NOT EXISTS idx_product_batches_warehouse_id ON public.product_batches(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_product_price_history_product_id ON public.product_price_history(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id ON public.stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_warehouse_id ON public.stock_movements(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_created_by ON public.stock_movements(created_by);
CREATE INDEX IF NOT EXISTS idx_stock_alerts_product_id ON public.stock_alerts(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_alerts_warehouse_id ON public.stock_alerts(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_stock_counts_warehouse_id ON public.stock_counts(warehouse_id);
CREATE INDEX IF NOT EXISTS idx_stock_count_items_count_id ON public.stock_count_items(count_id);
CREATE INDEX IF NOT EXISTS idx_stock_count_items_product_id ON public.stock_count_items(product_id);

-- Purchasing Tables
CREATE INDEX IF NOT EXISTS idx_supply_requests_supplier_id ON public.supply_requests(supplier_id);
CREATE INDEX IF NOT EXISTS idx_supply_request_items_request_id ON public.supply_request_items(request_id);
CREATE INDEX IF NOT EXISTS idx_supply_request_items_product_id ON public.supply_request_items(product_id);
CREATE INDEX IF NOT EXISTS idx_supplier_evaluations_supplier_id ON public.supplier_evaluations(supplier_id);

-- User Management Tables
CREATE INDEX IF NOT EXISTS idx_user_roles_role_id ON public.user_roles(role_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_branch_id ON public.user_roles(branch_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_assigned_by ON public.user_roles(assigned_by);
CREATE INDEX IF NOT EXISTS idx_role_permissions_permission_id ON public.role_permissions(permission_id);
CREATE INDEX IF NOT EXISTS idx_notifications_user_id ON public.notifications(user_id);