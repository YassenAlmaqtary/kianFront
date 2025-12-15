/*
 * KAYAN ERP - SQL Server Database Schema
 * نظام كيان لإدارة الموارد
 *
 * هذا الملف يحتوي على جميع جداول النظام
 * Compatible with SQL Server 2016 and later
 */

USE master;
GO

-- إنشاء قاعدة البيانات
IF NOT EXISTS (SELECT name FROM sys.databases WHERE name = 'KayanERP')
BEGIN
    CREATE DATABASE KayanERP;
END
GO

USE KayanERP;
GO

-- =====================================================
-- جدول المستخدمين (Users)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'users')
BEGIN
    CREATE TABLE users (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        email NVARCHAR(255) NOT NULL UNIQUE,
        password_hash NVARCHAR(512) NOT NULL,
        full_name NVARCHAR(255),
        role NVARCHAR(50) NOT NULL DEFAULT 'user',
        phone NVARCHAR(20),
        is_active BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        last_login DATETIME2,

        INDEX idx_users_email (email),
        INDEX idx_users_role (role),
        INDEX idx_users_active (is_active)
    );
END
GO

-- =====================================================
-- جدول الشركات/المؤسسات (Organizations)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'organizations')
BEGIN
    CREATE TABLE organizations (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        name NVARCHAR(255) NOT NULL,
        name_en NVARCHAR(255),
        tax_number NVARCHAR(50),
        commercial_register NVARCHAR(50),
        phone NVARCHAR(20),
        email NVARCHAR(255),
        address NVARCHAR(MAX),
        city NVARCHAR(100),
        country NVARCHAR(100) DEFAULT N'السعودية',
        logo_url NVARCHAR(500),
        is_active BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        INDEX idx_organizations_active (is_active)
    );
END
GO

-- =====================================================
-- جدول الفروع (Branches)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'branches')
BEGIN
    CREATE TABLE branches (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        name NVARCHAR(255) NOT NULL,
        name_en NVARCHAR(255),
        code NVARCHAR(50),
        phone NVARCHAR(20),
        address NVARCHAR(MAX),
        city NVARCHAR(100),
        is_main BIT NOT NULL DEFAULT 0,
        is_active BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        INDEX idx_branches_org (organization_id),
        INDEX idx_branches_active (is_active)
    );
END
GO

-- =====================================================
-- جدول الفئات (Categories)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'categories')
BEGIN
    CREATE TABLE categories (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        name NVARCHAR(255) NOT NULL,
        name_en NVARCHAR(255),
        description NVARCHAR(MAX),
        parent_id UNIQUEIDENTIFIER NULL,
        sort_order INT DEFAULT 0,
        is_active BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (parent_id) REFERENCES categories(id),
        INDEX idx_categories_org (organization_id),
        INDEX idx_categories_parent (parent_id),
        INDEX idx_categories_active (is_active)
    );
END
GO

-- =====================================================
-- جدول المنتجات (Products)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'products')
BEGIN
    CREATE TABLE products (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        category_id UNIQUEIDENTIFIER,
        name NVARCHAR(255) NOT NULL,
        name_en NVARCHAR(255),
        description NVARCHAR(MAX),
        barcode NVARCHAR(100),
        sku NVARCHAR(100),
        unit NVARCHAR(50) DEFAULT N'قطعة',
        cost_price DECIMAL(18,2) DEFAULT 0,
        selling_price DECIMAL(18,2) NOT NULL,
        tax_rate DECIMAL(5,2) DEFAULT 15.00,
        min_stock_level INT DEFAULT 0,
        max_stock_level INT,
        image_url NVARCHAR(500),
        is_active BIT NOT NULL DEFAULT 1,
        is_service BIT NOT NULL DEFAULT 0,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (category_id) REFERENCES categories(id) ON DELETE SET NULL,
        INDEX idx_products_org (organization_id),
        INDEX idx_products_category (category_id),
        INDEX idx_products_barcode (barcode),
        INDEX idx_products_sku (sku),
        INDEX idx_products_active (is_active)
    );
END
GO

-- =====================================================
-- جدول المخزون (Inventory)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'inventory')
BEGIN
    CREATE TABLE inventory (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        product_id UNIQUEIDENTIFIER NOT NULL,
        branch_id UNIQUEIDENTIFIER NOT NULL,
        quantity DECIMAL(18,3) NOT NULL DEFAULT 0,
        reserved_quantity DECIMAL(18,3) NOT NULL DEFAULT 0,
        available_quantity AS (quantity - reserved_quantity) PERSISTED,
        last_updated DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (product_id) REFERENCES products(id) ON DELETE CASCADE,
        FOREIGN KEY (branch_id) REFERENCES branches(id) ON DELETE CASCADE,
        UNIQUE (product_id, branch_id),
        INDEX idx_inventory_product (product_id),
        INDEX idx_inventory_branch (branch_id)
    );
END
GO

-- =====================================================
-- جدول العملاء (Customers)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'customers')
BEGIN
    CREATE TABLE customers (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        name NVARCHAR(255) NOT NULL,
        name_en NVARCHAR(255),
        email NVARCHAR(255),
        phone NVARCHAR(20),
        tax_number NVARCHAR(50),
        address NVARCHAR(MAX),
        city NVARCHAR(100),
        country NVARCHAR(100) DEFAULT N'السعودية',
        customer_type NVARCHAR(50) DEFAULT N'أفراد',
        credit_limit DECIMAL(18,2) DEFAULT 0,
        current_balance DECIMAL(18,2) DEFAULT 0,
        loyalty_points INT DEFAULT 0,
        is_active BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        INDEX idx_customers_org (organization_id),
        INDEX idx_customers_phone (phone),
        INDEX idx_customers_email (email),
        INDEX idx_customers_active (is_active)
    );
END
GO

-- =====================================================
-- جدول الموردين (Suppliers)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'suppliers')
BEGIN
    CREATE TABLE suppliers (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        name NVARCHAR(255) NOT NULL,
        name_en NVARCHAR(255),
        email NVARCHAR(255),
        phone NVARCHAR(20),
        tax_number NVARCHAR(50),
        address NVARCHAR(MAX),
        city NVARCHAR(100),
        country NVARCHAR(100) DEFAULT N'السعودية',
        payment_terms NVARCHAR(255),
        current_balance DECIMAL(18,2) DEFAULT 0,
        is_active BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        INDEX idx_suppliers_org (organization_id),
        INDEX idx_suppliers_active (is_active)
    );
END
GO

-- =====================================================
-- جدول الفواتير (Invoices)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'invoices')
BEGIN
    CREATE TABLE invoices (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        branch_id UNIQUEIDENTIFIER NOT NULL,
        customer_id UNIQUEIDENTIFIER,
        invoice_number NVARCHAR(50) NOT NULL,
        invoice_type NVARCHAR(50) NOT NULL DEFAULT N'مبيعات',
        invoice_date DATETIME2 NOT NULL DEFAULT GETDATE(),
        due_date DATETIME2,
        subtotal DECIMAL(18,2) NOT NULL DEFAULT 0,
        tax_amount DECIMAL(18,2) NOT NULL DEFAULT 0,
        discount_amount DECIMAL(18,2) NOT NULL DEFAULT 0,
        total_amount DECIMAL(18,2) NOT NULL DEFAULT 0,
        paid_amount DECIMAL(18,2) NOT NULL DEFAULT 0,
        remaining_amount AS (total_amount - paid_amount) PERSISTED,
        payment_status NVARCHAR(50) DEFAULT N'غير مدفوع',
        payment_method NVARCHAR(50),
        notes NVARCHAR(MAX),
        created_by UNIQUEIDENTIFIER,
        is_cancelled BIT NOT NULL DEFAULT 0,
        cancelled_at DATETIME2,
        cancelled_by UNIQUEIDENTIFIER,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (branch_id) REFERENCES branches(id),
        FOREIGN KEY (customer_id) REFERENCES customers(id) ON DELETE SET NULL,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_invoices_org (organization_id),
        INDEX idx_invoices_branch (branch_id),
        INDEX idx_invoices_customer (customer_id),
        INDEX idx_invoices_number (invoice_number),
        INDEX idx_invoices_date (invoice_date),
        INDEX idx_invoices_status (payment_status)
    );
END
GO

-- =====================================================
-- جدول بنود الفواتير (Invoice Items)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'invoice_items')
BEGIN
    CREATE TABLE invoice_items (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        invoice_id UNIQUEIDENTIFIER NOT NULL,
        product_id UNIQUEIDENTIFIER NOT NULL,
        quantity DECIMAL(18,3) NOT NULL,
        unit_price DECIMAL(18,2) NOT NULL,
        tax_rate DECIMAL(5,2) DEFAULT 15.00,
        discount_rate DECIMAL(5,2) DEFAULT 0,
        subtotal AS (quantity * unit_price) PERSISTED,
        discount_amount AS (quantity * unit_price * discount_rate / 100) PERSISTED,
        tax_amount AS ((quantity * unit_price - (quantity * unit_price * discount_rate / 100)) * tax_rate / 100) PERSISTED,
        total_amount AS ((quantity * unit_price - (quantity * unit_price * discount_rate / 100)) * (1 + tax_rate / 100)) PERSISTED,
        notes NVARCHAR(MAX),
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
        FOREIGN KEY (product_id) REFERENCES products(id),
        INDEX idx_invoice_items_invoice (invoice_id),
        INDEX idx_invoice_items_product (product_id)
    );
END
GO

-- =====================================================
-- جدول المدفوعات (Payments)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'payments')
BEGIN
    CREATE TABLE payments (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        invoice_id UNIQUEIDENTIFIER,
        payment_date DATETIME2 NOT NULL DEFAULT GETDATE(),
        amount DECIMAL(18,2) NOT NULL,
        payment_method NVARCHAR(50) NOT NULL,
        reference_number NVARCHAR(100),
        notes NVARCHAR(MAX),
        created_by UNIQUEIDENTIFIER,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (invoice_id) REFERENCES invoices(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_payments_org (organization_id),
        INDEX idx_payments_invoice (invoice_id),
        INDEX idx_payments_date (payment_date)
    );
END
GO

-- =====================================================
-- جدول طرق الدفع (Payment Methods)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'payment_methods')
BEGIN
    CREATE TABLE payment_methods (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        name NVARCHAR(100) NOT NULL,
        name_en NVARCHAR(100),
        description NVARCHAR(MAX),
        is_active BIT NOT NULL DEFAULT 1,
        requires_reference BIT NOT NULL DEFAULT 0,
        sort_order INT DEFAULT 0,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        INDEX idx_payment_methods_org (organization_id),
        INDEX idx_payment_methods_active (is_active)
    );
END
GO

-- =====================================================
-- جدول العملات (Currencies)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'currencies')
BEGIN
    CREATE TABLE currencies (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        code NVARCHAR(10) NOT NULL,
        name NVARCHAR(100) NOT NULL,
        name_en NVARCHAR(100),
        symbol NVARCHAR(10) NOT NULL,
        exchange_rate DECIMAL(18,6) NOT NULL DEFAULT 1.000000,
        is_base BIT NOT NULL DEFAULT 0,
        is_active BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        INDEX idx_currencies_org (organization_id),
        INDEX idx_currencies_code (code),
        INDEX idx_currencies_active (is_active)
    );
END
GO

-- =====================================================
-- جدول الموظفين (Employees)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'employees')
BEGIN
    CREATE TABLE employees (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        user_id UNIQUEIDENTIFIER,
        employee_number NVARCHAR(50),
        full_name NVARCHAR(255) NOT NULL,
        email NVARCHAR(255),
        phone NVARCHAR(20),
        national_id NVARCHAR(50),
        job_title NVARCHAR(100),
        department NVARCHAR(100),
        hire_date DATE,
        salary DECIMAL(18,2),
        is_active BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_employees_org (organization_id),
        INDEX idx_employees_user (user_id),
        INDEX idx_employees_active (is_active)
    );
END
GO

-- =====================================================
-- جدول دليل الحسابات (Chart of Accounts)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'chart_of_accounts')
BEGIN
    CREATE TABLE chart_of_accounts (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        account_code NVARCHAR(50) NOT NULL,
        account_name NVARCHAR(255) NOT NULL,
        account_name_en NVARCHAR(255),
        account_type NVARCHAR(50) NOT NULL,
        parent_id UNIQUEIDENTIFIER,
        is_parent BIT NOT NULL DEFAULT 0,
        level INT NOT NULL DEFAULT 1,
        balance DECIMAL(18,2) DEFAULT 0,
        is_active BIT NOT NULL DEFAULT 1,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (parent_id) REFERENCES chart_of_accounts(id),
        INDEX idx_accounts_org (organization_id),
        INDEX idx_accounts_code (account_code),
        INDEX idx_accounts_type (account_type),
        INDEX idx_accounts_parent (parent_id),
        INDEX idx_accounts_active (is_active)
    );
END
GO

-- =====================================================
-- جدول القيود المحاسبية (Journal Entries)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'journal_entries')
BEGIN
    CREATE TABLE journal_entries (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        entry_number NVARCHAR(50) NOT NULL,
        entry_date DATETIME2 NOT NULL DEFAULT GETDATE(),
        description NVARCHAR(MAX),
        reference_type NVARCHAR(50),
        reference_id UNIQUEIDENTIFIER,
        is_posted BIT NOT NULL DEFAULT 0,
        posted_at DATETIME2,
        created_by UNIQUEIDENTIFIER,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_journal_org (organization_id),
        INDEX idx_journal_number (entry_number),
        INDEX idx_journal_date (entry_date),
        INDEX idx_journal_posted (is_posted)
    );
END
GO

-- =====================================================
-- جدول تفاصيل القيود (Journal Entry Lines)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'journal_entry_lines')
BEGIN
    CREATE TABLE journal_entry_lines (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        journal_entry_id UNIQUEIDENTIFIER NOT NULL,
        account_id UNIQUEIDENTIFIER NOT NULL,
        debit DECIMAL(18,2) DEFAULT 0,
        credit DECIMAL(18,2) DEFAULT 0,
        description NVARCHAR(MAX),
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (journal_entry_id) REFERENCES journal_entries(id) ON DELETE CASCADE,
        FOREIGN KEY (account_id) REFERENCES chart_of_accounts(id),
        INDEX idx_journal_lines_entry (journal_entry_id),
        INDEX idx_journal_lines_account (account_id)
    );
END
GO

-- =====================================================
-- جدول الاشتراكات (Subscriptions)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'subscriptions')
BEGIN
    CREATE TABLE subscriptions (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        plan_name NVARCHAR(100) NOT NULL,
        plan_price DECIMAL(18,2) NOT NULL,
        billing_cycle NVARCHAR(50) NOT NULL,
        start_date DATETIME2 NOT NULL DEFAULT GETDATE(),
        end_date DATETIME2 NOT NULL,
        is_active BIT NOT NULL DEFAULT 1,
        auto_renew BIT NOT NULL DEFAULT 1,
        max_users INT,
        max_branches INT,
        max_invoices_per_month INT,
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),
        updated_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        INDEX idx_subscriptions_org (organization_id),
        INDEX idx_subscriptions_active (is_active),
        INDEX idx_subscriptions_end_date (end_date)
    );
END
GO

-- =====================================================
-- جدول سجل النشاطات (Audit Log)
-- =====================================================
IF NOT EXISTS (SELECT * FROM sys.tables WHERE name = 'audit_log')
BEGIN
    CREATE TABLE audit_log (
        id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
        organization_id UNIQUEIDENTIFIER NOT NULL,
        user_id UNIQUEIDENTIFIER,
        action NVARCHAR(100) NOT NULL,
        table_name NVARCHAR(100),
        record_id UNIQUEIDENTIFIER,
        old_values NVARCHAR(MAX),
        new_values NVARCHAR(MAX),
        ip_address NVARCHAR(50),
        user_agent NVARCHAR(500),
        created_at DATETIME2 NOT NULL DEFAULT GETDATE(),

        FOREIGN KEY (organization_id) REFERENCES organizations(id) ON DELETE CASCADE,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE SET NULL,
        INDEX idx_audit_org (organization_id),
        INDEX idx_audit_user (user_id),
        INDEX idx_audit_action (action),
        INDEX idx_audit_table (table_name),
        INDEX idx_audit_date (created_at)
    );
END
GO

PRINT 'Database schema created successfully!';
PRINT 'جميع الجداول تم إنشاؤها بنجاح';
GO
