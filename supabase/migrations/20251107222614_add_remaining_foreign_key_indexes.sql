/*
  # إضافة Foreign Key Indexes المتبقية

  ## المشكلة
  26 foreign key بدون indexes

  ## الحل
  إضافة indexes لجميع foreign keys المفقودة

  ## Tables المتأثرة
  - audit_logs (1)
  - chart_of_accounts (1)
  - cost_centers (1)
  - invoice_items (2)
  - invoices (3)
  - journal_entry_lines (2)
  - loyalty_transactions (1)
  - notifications (1)
  - payments (2)
  - price_quotes (1)
  - product_price_history (1)
  - products (1)
  - reward_redemptions (1)
  - stock_counts (1)
  - stock_movements (3)
  - supply_requests (1)
  - twofa_recovery_codes (1)
  - warehouses (1)
  - zatca_invoices (1)
*/

-- audit_logs
CREATE INDEX IF NOT EXISTS idx_audit_logs_user_id_fk ON audit_logs(user_id);

-- chart_of_accounts
CREATE INDEX IF NOT EXISTS idx_chart_of_accounts_account_type_id_fk ON chart_of_accounts(account_type_id);

-- cost_centers
CREATE INDEX IF NOT EXISTS idx_cost_centers_parent_id_fk ON cost_centers(parent_id);

-- invoice_items
CREATE INDEX IF NOT EXISTS idx_invoice_items_invoice_id_fk ON invoice_items(invoice_id);
CREATE INDEX IF NOT EXISTS idx_invoice_items_product_id_fk ON invoice_items(product_id);

-- invoices
CREATE INDEX IF NOT EXISTS idx_invoices_created_by_fk ON invoices(created_by);
CREATE INDEX IF NOT EXISTS idx_invoices_customer_id_fk ON invoices(customer_id);
CREATE INDEX IF NOT EXISTS idx_invoices_supplier_id_fk ON invoices(supplier_id);

-- journal_entry_lines
CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_cost_center_id_fk ON journal_entry_lines(cost_center_id);
CREATE INDEX IF NOT EXISTS idx_journal_entry_lines_journal_entry_id_fk ON journal_entry_lines(journal_entry_id);

-- loyalty_transactions
CREATE INDEX IF NOT EXISTS idx_loyalty_transactions_customer_id_fk ON loyalty_transactions(customer_id);

-- notifications
CREATE INDEX IF NOT EXISTS idx_notifications_user_id_fk ON notifications(user_id);

-- payments
CREATE INDEX IF NOT EXISTS idx_payments_created_by_fk ON payments(created_by);
CREATE INDEX IF NOT EXISTS idx_payments_invoice_id_fk ON payments(invoice_id);

-- price_quotes
CREATE INDEX IF NOT EXISTS idx_price_quotes_customer_id_fk ON price_quotes(customer_id);

-- product_price_history
CREATE INDEX IF NOT EXISTS idx_product_price_history_product_id_fk ON product_price_history(product_id);

-- products
CREATE INDEX IF NOT EXISTS idx_products_category_id_fk ON products(category_id);

-- reward_redemptions
CREATE INDEX IF NOT EXISTS idx_reward_redemptions_customer_id_fk ON reward_redemptions(customer_id);

-- stock_counts
CREATE INDEX IF NOT EXISTS idx_stock_counts_warehouse_id_fk ON stock_counts(warehouse_id);

-- stock_movements
CREATE INDEX IF NOT EXISTS idx_stock_movements_created_by_fk ON stock_movements(created_by);
CREATE INDEX IF NOT EXISTS idx_stock_movements_product_id_fk ON stock_movements(product_id);
CREATE INDEX IF NOT EXISTS idx_stock_movements_warehouse_id_fk ON stock_movements(warehouse_id);

-- supply_requests
CREATE INDEX IF NOT EXISTS idx_supply_requests_supplier_id_fk ON supply_requests(supplier_id);

-- twofa_recovery_codes
CREATE INDEX IF NOT EXISTS idx_twofa_recovery_codes_user_id_fk ON twofa_recovery_codes(user_id);

-- warehouses
CREATE INDEX IF NOT EXISTS idx_warehouses_manager_id_fk ON warehouses(manager_id);

-- zatca_invoices
CREATE INDEX IF NOT EXISTS idx_zatca_invoices_invoice_id_fk ON zatca_invoices(invoice_id);
