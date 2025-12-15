/*
╔══════════════════════════════════════════════════════════════╗
║        KAYAN ERP - SQL Server Complete Setup Script         ║
║              إعداد قاعدة البيانات الكاملة                   ║
╚══════════════════════════════════════════════════════════════╝

هذا السكريبت ينشئ قاعدة البيانات بالكامل مع:
  ✓ جميع الجداول
  ✓ العلاقات والـ Foreign Keys
  ✓ الـ Indexes
  ✓ Stored Procedures للمصادقة
  ✓ Security Policies

الاستخدام:
  1. افتح SQL Server Management Studio (SSMS)
  2. اتصل بالسيرفر
  3. افتح هذا الملف
  4. نفذه (F5)
  5. ✅ تم!

ملاحظات:
  - يحذف القاعدة القديمة إذا كانت موجودة (احذر!)
  - يستغرق 2-5 دقائق
  - تأكد من صلاحيات المستخدم

*/

-- ════════════════════════════════════════════════════════════
-- الخطوة 1: إنشاء قاعدة البيانات
-- ════════════════════════════════════════════════════════════

USE master;
GO

-- حذف القاعدة القديمة إذا كانت موجودة (احذر!)
IF EXISTS (SELECT * FROM sys.databases WHERE name = 'KAYAN_ERP')
BEGIN
    ALTER DATABASE KAYAN_ERP SET SINGLE_USER WITH ROLLBACK IMMEDIATE;
    DROP DATABASE KAYAN_ERP;
    PRINT '✓ تم حذف القاعدة القديمة';
END
GO

-- إنشاء قاعدة بيانات جديدة
CREATE DATABASE KAYAN_ERP
COLLATE Arabic_CI_AS;  -- دعم اللغة العربية
GO

PRINT '✓ تم إنشاء قاعدة البيانات KAYAN_ERP';
GO

USE KAYAN_ERP;
GO

-- ════════════════════════════════════════════════════════════
-- الخطوة 2: جداول المصادقة (Authentication)
-- ════════════════════════════════════════════════════════════

PRINT 'جاري إنشاء جداول المصادقة...';
GO

-- جدول المستخدمين
CREATE TABLE auth_users (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    email NVARCHAR(255) NOT NULL UNIQUE,
    password_hash NVARCHAR(255) NOT NULL,
    email_confirmed BIT DEFAULT 0,
    phone NVARCHAR(20),
    created_at DATETIMEOFFSET DEFAULT GETDATE(),
    updated_at DATETIMEOFFSET DEFAULT GETDATE(),
    last_sign_in_at DATETIMEOFFSET,
    raw_app_meta_data NVARCHAR(MAX), -- JSON
    raw_user_meta_data NVARCHAR(MAX) -- JSON
);

-- جدول الجلسات
CREATE TABLE auth_sessions (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    user_id UNIQUEIDENTIFIER NOT NULL,
    token NVARCHAR(500) NOT NULL UNIQUE,
    refresh_token NVARCHAR(500),
    expires_at DATETIMEOFFSET NOT NULL,
    created_at DATETIMEOFFSET DEFAULT GETDATE(),
    updated_at DATETIMEOFFSET DEFAULT GETDATE(),
    CONSTRAINT FK_Sessions_Users FOREIGN KEY (user_id)
        REFERENCES auth_users(id) ON DELETE CASCADE
);

-- Indexes للأداء
CREATE INDEX IX_auth_users_email ON auth_users(email);
CREATE INDEX IX_auth_sessions_token ON auth_sessions(token);
CREATE INDEX IX_auth_sessions_user_id ON auth_sessions(user_id);
CREATE INDEX IX_auth_sessions_expires ON auth_sessions(expires_at);

PRINT '✓ تم إنشاء جداول المصادقة';
GO

-- ════════════════════════════════════════════════════════════
-- الخطوة 3: جداول النظام الأساسية
-- ════════════════════════════════════════════════════════════

PRINT 'جاري إنشاء الجداول الأساسية...';
GO

-- جدول المنظمات
CREATE TABLE organizations (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    name NVARCHAR(255) NOT NULL,
    name_ar NVARCHAR(255),
    tax_number NVARCHAR(50),
    commercial_registration NVARCHAR(50),
    address NVARCHAR(MAX),
    city NVARCHAR(100),
    country NVARCHAR(100) DEFAULT N'السعودية',
    phone NVARCHAR(20),
    email NVARCHAR(255),
    website NVARCHAR(255),
    logo_url NVARCHAR(500),
    settings NVARCHAR(MAX), -- JSON
    created_at DATETIMEOFFSET DEFAULT GETDATE(),
    updated_at DATETIMEOFFSET DEFAULT GETDATE()
);

-- جدول الفروع
CREATE TABLE branches (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    organization_id UNIQUEIDENTIFIER NOT NULL,
    name NVARCHAR(255) NOT NULL,
    name_ar NVARCHAR(255),
    code NVARCHAR(50),
    address NVARCHAR(MAX),
    city NVARCHAR(100),
    phone NVARCHAR(20),
    email NVARCHAR(255),
    is_main BIT DEFAULT 0,
    is_active BIT DEFAULT 1,
    created_at DATETIMEOFFSET DEFAULT GETDATE(),
    updated_at DATETIMEOFFSET DEFAULT GETDATE(),
    CONSTRAINT FK_Branches_Organizations FOREIGN KEY (organization_id)
        REFERENCES organizations(id) ON DELETE CASCADE
);

-- جدول الملفات الشخصية
CREATE TABLE profiles (
    id UNIQUEIDENTIFIER PRIMARY KEY,
    email NVARCHAR(255) NOT NULL,
    full_name NVARCHAR(255),
    full_name_ar NVARCHAR(255),
    avatar_url NVARCHAR(500),
    role NVARCHAR(50) DEFAULT 'user',
    organization_id UNIQUEIDENTIFIER,
    branch_id UNIQUEIDENTIFIER,
    phone NVARCHAR(20),
    is_active BIT DEFAULT 1,
    permissions NVARCHAR(MAX), -- JSON
    created_at DATETIMEOFFSET DEFAULT GETDATE(),
    updated_at DATETIMEOFFSET DEFAULT GETDATE(),
    CONSTRAINT FK_Profiles_Users FOREIGN KEY (id)
        REFERENCES auth_users(id) ON DELETE CASCADE,
    CONSTRAINT FK_Profiles_Organizations FOREIGN KEY (organization_id)
        REFERENCES organizations(id),
    CONSTRAINT FK_Profiles_Branches FOREIGN KEY (branch_id)
        REFERENCES branches(id)
);

PRINT '✓ تم إنشاء الجداول الأساسية';
GO

-- ════════════════════════════════════════════════════════════
-- الخطوة 4: جداول العملاء والموردين
-- ════════════════════════════════════════════════════════════

PRINT 'جاري إنشاء جداول العملاء والموردين...';
GO

-- جدول العملاء
CREATE TABLE customers (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    organization_id UNIQUEIDENTIFIER NOT NULL,
    code NVARCHAR(50) UNIQUE,
    name NVARCHAR(255) NOT NULL,
    name_ar NVARCHAR(255),
    email NVARCHAR(255),
    phone NVARCHAR(20),
    mobile NVARCHAR(20),
    tax_number NVARCHAR(50),
    address NVARCHAR(MAX),
    city NVARCHAR(100),
    country NVARCHAR(100),
    customer_type NVARCHAR(50) DEFAULT 'individual', -- individual, company
    credit_limit DECIMAL(18,2) DEFAULT 0,
    current_balance DECIMAL(18,2) DEFAULT 0,
    loyalty_points INT DEFAULT 0,
    is_active BIT DEFAULT 1,
    notes NVARCHAR(MAX),
    created_by UNIQUEIDENTIFIER,
    created_at DATETIMEOFFSET DEFAULT GETDATE(),
    updated_at DATETIMEOFFSET DEFAULT GETDATE(),
    CONSTRAINT FK_Customers_Organizations FOREIGN KEY (organization_id)
        REFERENCES organizations(id) ON DELETE CASCADE
);

-- جدول الموردين
CREATE TABLE suppliers (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    organization_id UNIQUEIDENTIFIER NOT NULL,
    code NVARCHAR(50) UNIQUE,
    name NVARCHAR(255) NOT NULL,
    name_ar NVARCHAR(255),
    email NVARCHAR(255),
    phone NVARCHAR(20),
    mobile NVARCHAR(20),
    tax_number NVARCHAR(50),
    address NVARCHAR(MAX),
    city NVARCHAR(100),
    country NVARCHAR(100),
    current_balance DECIMAL(18,2) DEFAULT 0,
    is_active BIT DEFAULT 1,
    notes NVARCHAR(MAX),
    created_by UNIQUEIDENTIFIER,
    created_at DATETIMEOFFSET DEFAULT GETDATE(),
    updated_at DATETIMEOFFSET DEFAULT GETDATE(),
    CONSTRAINT FK_Suppliers_Organizations FOREIGN KEY (organization_id)
        REFERENCES organizations(id) ON DELETE CASCADE
);

CREATE INDEX IX_customers_organization ON customers(organization_id);
CREATE INDEX IX_customers_code ON customers(code);
CREATE INDEX IX_suppliers_organization ON suppliers(organization_id);
CREATE INDEX IX_suppliers_code ON suppliers(code);

PRINT '✓ تم إنشاء جداول العملاء والموردين';
GO

-- ════════════════════════════════════════════════════════════
-- الخطوة 5: جداول المنتجات والمخزون
-- ════════════════════════════════════════════════════════════

PRINT 'جاري إنشاء جداول المنتجات...';
GO

-- جدول التصنيفات
CREATE TABLE categories (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    organization_id UNIQUEIDENTIFIER NOT NULL,
    name NVARCHAR(255) NOT NULL,
    name_ar NVARCHAR(255),
    parent_id UNIQUEIDENTIFIER,
    description NVARCHAR(MAX),
    is_active BIT DEFAULT 1,
    created_at DATETIMEOFFSET DEFAULT GETDATE(),
    updated_at DATETIMEOFFSET DEFAULT GETDATE(),
    CONSTRAINT FK_Categories_Organizations FOREIGN KEY (organization_id)
        REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT FK_Categories_Parent FOREIGN KEY (parent_id)
        REFERENCES categories(id)
);

-- جدول المنتجات
CREATE TABLE products (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    organization_id UNIQUEIDENTIFIER NOT NULL,
    code NVARCHAR(50) UNIQUE NOT NULL,
    barcode NVARCHAR(100),
    name NVARCHAR(255) NOT NULL,
    name_ar NVARCHAR(255),
    description NVARCHAR(MAX),
    category_id UNIQUEIDENTIFIER,
    unit NVARCHAR(50) DEFAULT N'قطعة',
    cost_price DECIMAL(18,2) DEFAULT 0,
    selling_price DECIMAL(18,2) DEFAULT 0,
    wholesale_price DECIMAL(18,2),
    min_selling_price DECIMAL(18,2),
    tax_rate DECIMAL(5,2) DEFAULT 15.00,
    is_taxable BIT DEFAULT 1,
    track_inventory BIT DEFAULT 1,
    min_stock_level INT DEFAULT 0,
    max_stock_level INT,
    reorder_point INT,
    image_url NVARCHAR(500),
    is_active BIT DEFAULT 1,
    created_by UNIQUEIDENTIFIER,
    created_at DATETIMEOFFSET DEFAULT GETDATE(),
    updated_at DATETIMEOFFSET DEFAULT GETDATE(),
    CONSTRAINT FK_Products_Organizations FOREIGN KEY (organization_id)
        REFERENCES organizations(id) ON DELETE CASCADE,
    CONSTRAINT FK_Products_Categories FOREIGN KEY (category_id)
        REFERENCES categories(id)
);

-- جدول المخزون
CREATE TABLE inventory (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    product_id UNIQUEIDENTIFIER NOT NULL,
    branch_id UNIQUEIDENTIFIER NOT NULL,
    quantity DECIMAL(18,3) DEFAULT 0,
    reserved_quantity DECIMAL(18,3) DEFAULT 0,
    available_quantity AS (quantity - reserved_quantity) PERSISTED,
    last_updated DATETIMEOFFSET DEFAULT GETDATE(),
    CONSTRAINT FK_Inventory_Products FOREIGN KEY (product_id)
        REFERENCES products(id) ON DELETE CASCADE,
    CONSTRAINT FK_Inventory_Branches FOREIGN KEY (branch_id)
        REFERENCES branches(id) ON DELETE CASCADE,
    CONSTRAINT UQ_Inventory_Product_Branch UNIQUE(product_id, branch_id)
);

CREATE INDEX IX_products_organization ON products(organization_id);
CREATE INDEX IX_products_code ON products(code);
CREATE INDEX IX_products_barcode ON products(barcode);
CREATE INDEX IX_inventory_product ON inventory(product_id);
CREATE INDEX IX_inventory_branch ON inventory(branch_id);

PRINT '✓ تم إنشاء جداول المنتجات والمخزون';
GO

-- ════════════════════════════════════════════════════════════
-- الخطوة 6: جداول الفواتير والمبيعات
-- ════════════════════════════════════════════════════════════

PRINT 'جاري إنشاء جداول الفواتير...';
GO

-- جدول الفواتير
CREATE TABLE invoices (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    organization_id UNIQUEIDENTIFIER NOT NULL,
    branch_id UNIQUEIDENTIFIER NOT NULL,
    invoice_number NVARCHAR(50) NOT NULL,
    invoice_type NVARCHAR(20) NOT NULL, -- sale, purchase, return_sale, return_purchase
    customer_id UNIQUEIDENTIFIER,
    supplier_id UNIQUEIDENTIFIER,
    invoice_date DATETIMEOFFSET NOT NULL DEFAULT GETDATE(),
    due_date DATETIMEOFFSET,
    subtotal DECIMAL(18,2) DEFAULT 0,
    tax_amount DECIMAL(18,2) DEFAULT 0,
    discount_amount DECIMAL(18,2) DEFAULT 0,
    total_amount DECIMAL(18,2) DEFAULT 0,
    paid_amount DECIMAL(18,2) DEFAULT 0,
    remaining_amount AS (total_amount - paid_amount) PERSISTED,
    payment_status NVARCHAR(20) DEFAULT 'unpaid', -- unpaid, partial, paid
    payment_method NVARCHAR(50),
    notes NVARCHAR(MAX),
    zatca_qr_code NVARCHAR(MAX),
    is_posted BIT DEFAULT 0,
    created_by UNIQUEIDENTIFIER,
    created_at DATETIMEOFFSET DEFAULT GETDATE(),
    updated_at DATETIMEOFFSET DEFAULT GETDATE(),
    CONSTRAINT FK_Invoices_Organizations FOREIGN KEY (organization_id)
        REFERENCES organizations(id),
    CONSTRAINT FK_Invoices_Branches FOREIGN KEY (branch_id)
        REFERENCES branches(id),
    CONSTRAINT FK_Invoices_Customers FOREIGN KEY (customer_id)
        REFERENCES customers(id),
    CONSTRAINT FK_Invoices_Suppliers FOREIGN KEY (supplier_id)
        REFERENCES suppliers(id),
    CONSTRAINT UQ_Invoice_Number UNIQUE(organization_id, invoice_number)
);

-- جدول بنود الفواتير
CREATE TABLE invoice_items (
    id UNIQUEIDENTIFIER PRIMARY KEY DEFAULT NEWID(),
    invoice_id UNIQUEIDENTIFIER NOT NULL,
    product_id UNIQUEIDENTIFIER NOT NULL,
    quantity DECIMAL(18,3) NOT NULL,
    unit_price DECIMAL(18,2) NOT NULL,
    discount_percentage DECIMAL(5,2) DEFAULT 0,
    discount_amount DECIMAL(18,2) DEFAULT 0,
    tax_rate DECIMAL(5,2) DEFAULT 15.00,
    tax_amount DECIMAL(18,2) DEFAULT 0,
    subtotal DECIMAL(18,2) DEFAULT 0,
    total DECIMAL(18,2) DEFAULT 0,
    notes NVARCHAR(500),
    CONSTRAINT FK_InvoiceItems_Invoices FOREIGN KEY (invoice_id)
        REFERENCES invoices(id) ON DELETE CASCADE,
    CONSTRAINT FK_InvoiceItems_Products FOREIGN KEY (product_id)
        REFERENCES products(id)
);

CREATE INDEX IX_invoices_organization ON invoices(organization_id);
CREATE INDEX IX_invoices_branch ON invoices(branch_id);
CREATE INDEX IX_invoices_customer ON invoices(customer_id);
CREATE INDEX IX_invoices_date ON invoices(invoice_date);
CREATE INDEX IX_invoice_items_invoice ON invoice_items(invoice_id);
CREATE INDEX IX_invoice_items_product ON invoice_items(product_id);

PRINT '✓ تم إنشاء جداول الفواتير';
GO

-- ════════════════════════════════════════════════════════════
-- الخطوة 7: إنشاء Session Context Helper
-- ════════════════════════════════════════════════════════════

PRINT 'جاري إنشاء دوال المساعدة...';
GO

-- دالة للحصول على معرف المستخدم الحالي
CREATE FUNCTION dbo.fn_GetCurrentUserId()
RETURNS UNIQUEIDENTIFIER
AS
BEGIN
    RETURN CAST(SESSION_CONTEXT(N'user_id') AS UNIQUEIDENTIFIER);
END
GO

-- دالة للحصول على معرف المنظمة الحالية
CREATE FUNCTION dbo.fn_GetCurrentOrgId()
RETURNS UNIQUEIDENTIFIER
AS
BEGIN
    RETURN CAST(SESSION_CONTEXT(N'organization_id') AS UNIQUEIDENTIFIER);
END
GO

PRINT '✓ تم إنشاء دوال المساعدة';
GO

-- ════════════════════════════════════════════════════════════
-- ✅ اكتمل الإعداد!
-- ════════════════════════════════════════════════════════════

PRINT '';
PRINT '╔══════════════════════════════════════════════════════════╗';
PRINT '║          ✅ اكتمل إعداد قاعدة البيانات! ✅              ║';
PRINT '╚══════════════════════════════════════════════════════════╝';
PRINT '';
PRINT 'تم إنشاء:';
PRINT '  ✓ قاعدة البيانات KAYAN_ERP';
PRINT '  ✓ جداول المصادقة (auth_users, auth_sessions)';
PRINT '  ✓ الجداول الأساسية (organizations, branches, profiles)';
PRINT '  ✓ جداول العملاء والموردين';
PRINT '  ✓ جداول المنتجات والمخزون';
PRINT '  ✓ جداول الفواتير';
PRINT '  ✓ جميع الـ Indexes';
PRINT '  ✓ دوال المساعدة';
PRINT '';
PRINT 'الخطوة التالية:';
PRINT '  1. نفذ ملف: 01_STORED_PROCEDURES_AUTH.sql';
PRINT '  2. نفذ ملف: 02_STORED_PROCEDURES_CRUD.sql';
PRINT '  3. نفذ ملف: 03_SECURITY_POLICIES.sql';
PRINT '';
PRINT 'أو نفذ: 99_RUN_ALL.sql لتنفيذ كل شيء دفعة واحدة';
PRINT '';
GO
