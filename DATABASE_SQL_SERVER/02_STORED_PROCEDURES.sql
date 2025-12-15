/*
 * KAYAN ERP - SQL Server Stored Procedures
 * الإجراءات المخزنة للعمليات الأساسية
 */

USE KayanERP;
GO

-- =====================================================
-- إجراء تسجيل المستخدم
-- =====================================================
IF OBJECT_ID('sp_register_user', 'P') IS NOT NULL
    DROP PROCEDURE sp_register_user;
GO

CREATE PROCEDURE sp_register_user
    @email NVARCHAR(255),
    @password_hash NVARCHAR(512),
    @full_name NVARCHAR(255),
    @phone NVARCHAR(20) = NULL
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- التحقق من وجود البريد الإلكتروني
        IF EXISTS (SELECT 1 FROM users WHERE email = @email)
        BEGIN
            RAISERROR(N'البريد الإلكتروني مستخدم بالفعل', 16, 1);
            RETURN;
        END

        -- إنشاء المستخدم
        DECLARE @user_id UNIQUEIDENTIFIER = NEWID();

        INSERT INTO users (id, email, password_hash, full_name, phone, role)
        VALUES (@user_id, @email, @password_hash, @full_name, @phone, 'user');

        SELECT @user_id AS user_id, N'تم التسجيل بنجاح' AS message;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
END
GO

-- =====================================================
-- إجراء تسجيل الدخول
-- =====================================================
IF OBJECT_ID('sp_login_user', 'P') IS NOT NULL
    DROP PROCEDURE sp_login_user;
GO

CREATE PROCEDURE sp_login_user
    @email NVARCHAR(255),
    @password_hash NVARCHAR(512)
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @user_id UNIQUEIDENTIFIER;
    DECLARE @stored_hash NVARCHAR(512);
    DECLARE @is_active BIT;

    SELECT @user_id = id, @stored_hash = password_hash, @is_active = is_active
    FROM users
    WHERE email = @email;

    IF @user_id IS NULL
    BEGIN
        RAISERROR(N'البريد الإلكتروني أو كلمة المرور غير صحيحة', 16, 1);
        RETURN;
    END

    IF @is_active = 0
    BEGIN
        RAISERROR(N'الحساب غير مفعل', 16, 1);
        RETURN;
    END

    IF @stored_hash <> @password_hash
    BEGIN
        RAISERROR(N'البريد الإلكتروني أو كلمة المرور غير صحيحة', 16, 1);
        RETURN;
    END

    -- تحديث آخر تسجيل دخول
    UPDATE users
    SET last_login = GETDATE(), updated_at = GETDATE()
    WHERE id = @user_id;

    -- إرجاع بيانات المستخدم
    SELECT id, email, full_name, role, phone
    FROM users
    WHERE id = @user_id;
END
GO

-- =====================================================
-- إجراء إضافة منتج
-- =====================================================
IF OBJECT_ID('sp_add_product', 'P') IS NOT NULL
    DROP PROCEDURE sp_add_product;
GO

CREATE PROCEDURE sp_add_product
    @organization_id UNIQUEIDENTIFIER,
    @category_id UNIQUEIDENTIFIER = NULL,
    @name NVARCHAR(255),
    @name_en NVARCHAR(255) = NULL,
    @barcode NVARCHAR(100) = NULL,
    @sku NVARCHAR(100) = NULL,
    @cost_price DECIMAL(18,2) = 0,
    @selling_price DECIMAL(18,2),
    @tax_rate DECIMAL(5,2) = 15.00,
    @min_stock_level INT = 0
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        DECLARE @product_id UNIQUEIDENTIFIER = NEWID();

        INSERT INTO products (
            id, organization_id, category_id, name, name_en,
            barcode, sku, cost_price, selling_price, tax_rate, min_stock_level
        )
        VALUES (
            @product_id, @organization_id, @category_id, @name, @name_en,
            @barcode, @sku, @cost_price, @selling_price, @tax_rate, @min_stock_level
        );

        SELECT @product_id AS product_id, N'تم إضافة المنتج بنجاح' AS message;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
END
GO

-- =====================================================
-- إجراء إنشاء فاتورة
-- =====================================================
IF OBJECT_ID('sp_create_invoice', 'P') IS NOT NULL
    DROP PROCEDURE sp_create_invoice;
GO

CREATE PROCEDURE sp_create_invoice
    @organization_id UNIQUEIDENTIFIER,
    @branch_id UNIQUEIDENTIFIER,
    @customer_id UNIQUEIDENTIFIER = NULL,
    @invoice_type NVARCHAR(50) = N'مبيعات',
    @payment_method NVARCHAR(50) = N'نقدي',
    @created_by UNIQUEIDENTIFIER,
    @items NVARCHAR(MAX) -- JSON array of items
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- إنشاء رقم الفاتورة
        DECLARE @invoice_number NVARCHAR(50);
        DECLARE @count INT;

        SELECT @count = COUNT(*) + 1
        FROM invoices
        WHERE organization_id = @organization_id
        AND YEAR(invoice_date) = YEAR(GETDATE());

        SET @invoice_number = 'INV-' + CAST(YEAR(GETDATE()) AS NVARCHAR(4)) + '-' + RIGHT('00000' + CAST(@count AS NVARCHAR(5)), 5);

        -- إنشاء الفاتورة
        DECLARE @invoice_id UNIQUEIDENTIFIER = NEWID();
        DECLARE @subtotal DECIMAL(18,2) = 0;
        DECLARE @tax_amount DECIMAL(18,2) = 0;
        DECLARE @total_amount DECIMAL(18,2) = 0;

        -- حساب الإجماليات من JSON
        SELECT
            @subtotal = SUM(CAST(JSON_VALUE(value, '$.quantity') AS DECIMAL(18,3)) *
                           CAST(JSON_VALUE(value, '$.unit_price') AS DECIMAL(18,2))),
            @tax_amount = SUM((CAST(JSON_VALUE(value, '$.quantity') AS DECIMAL(18,3)) *
                              CAST(JSON_VALUE(value, '$.unit_price') AS DECIMAL(18,2))) *
                             CAST(JSON_VALUE(value, '$.tax_rate') AS DECIMAL(5,2)) / 100)
        FROM OPENJSON(@items);

        SET @total_amount = @subtotal + @tax_amount;

        INSERT INTO invoices (
            id, organization_id, branch_id, customer_id, invoice_number,
            invoice_type, subtotal, tax_amount, total_amount, paid_amount,
            payment_status, payment_method, created_by
        )
        VALUES (
            @invoice_id, @organization_id, @branch_id, @customer_id, @invoice_number,
            @invoice_type, @subtotal, @tax_amount, @total_amount, @total_amount,
            N'مدفوع', @payment_method, @created_by
        );

        -- إضافة بنود الفاتورة
        INSERT INTO invoice_items (
            invoice_id, product_id, quantity, unit_price, tax_rate
        )
        SELECT
            @invoice_id,
            CAST(JSON_VALUE(value, '$.product_id') AS UNIQUEIDENTIFIER),
            CAST(JSON_VALUE(value, '$.quantity') AS DECIMAL(18,3)),
            CAST(JSON_VALUE(value, '$.unit_price') AS DECIMAL(18,2)),
            CAST(JSON_VALUE(value, '$.tax_rate') AS DECIMAL(5,2))
        FROM OPENJSON(@items);

        -- تحديث المخزون
        UPDATE i
        SET quantity = i.quantity - it.quantity,
            last_updated = GETDATE()
        FROM inventory i
        INNER JOIN invoice_items it ON i.product_id = it.product_id
        WHERE it.invoice_id = @invoice_id
        AND i.branch_id = @branch_id;

        SELECT @invoice_id AS invoice_id, @invoice_number AS invoice_number, N'تم إنشاء الفاتورة بنجاح' AS message;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
END
GO

-- =====================================================
-- إجراء تحديث المخزون
-- =====================================================
IF OBJECT_ID('sp_update_inventory', 'P') IS NOT NULL
    DROP PROCEDURE sp_update_inventory;
GO

CREATE PROCEDURE sp_update_inventory
    @product_id UNIQUEIDENTIFIER,
    @branch_id UNIQUEIDENTIFIER,
    @quantity_change DECIMAL(18,3),
    @operation_type NVARCHAR(20) = 'add' -- add or subtract
AS
BEGIN
    SET NOCOUNT ON;

    BEGIN TRY
        BEGIN TRANSACTION;

        -- التحقق من وجود السجل
        IF NOT EXISTS (SELECT 1 FROM inventory WHERE product_id = @product_id AND branch_id = @branch_id)
        BEGIN
            -- إنشاء سجل جديد
            INSERT INTO inventory (product_id, branch_id, quantity, reserved_quantity)
            VALUES (@product_id, @branch_id,
                   CASE WHEN @operation_type = 'add' THEN @quantity_change ELSE 0 END,
                   0);
        END
        ELSE
        BEGIN
            -- تحديث السجل الموجود
            UPDATE inventory
            SET quantity = CASE
                WHEN @operation_type = 'add' THEN quantity + @quantity_change
                ELSE quantity - @quantity_change
            END,
            last_updated = GETDATE()
            WHERE product_id = @product_id AND branch_id = @branch_id;
        END

        -- التحقق من عدم وجود كمية سالبة
        IF EXISTS (SELECT 1 FROM inventory WHERE product_id = @product_id AND branch_id = @branch_id AND quantity < 0)
        BEGIN
            RAISERROR(N'الكمية المتوفرة غير كافية', 16, 1);
            ROLLBACK TRANSACTION;
            RETURN;
        END

        SELECT N'تم تحديث المخزون بنجاح' AS message;

        COMMIT TRANSACTION;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        THROW;
    END CATCH
END
GO

-- =====================================================
-- إجراء الحصول على تقرير المبيعات
-- =====================================================
IF OBJECT_ID('sp_get_sales_report', 'P') IS NOT NULL
    DROP PROCEDURE sp_get_sales_report;
GO

CREATE PROCEDURE sp_get_sales_report
    @organization_id UNIQUEIDENTIFIER,
    @start_date DATETIME2,
    @end_date DATETIME2,
    @branch_id UNIQUEIDENTIFIER = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        i.id,
        i.invoice_number,
        i.invoice_date,
        c.name AS customer_name,
        b.name AS branch_name,
        i.subtotal,
        i.tax_amount,
        i.total_amount,
        i.paid_amount,
        i.payment_status,
        i.payment_method,
        u.full_name AS created_by_name
    FROM invoices i
    LEFT JOIN customers c ON i.customer_id = c.id
    LEFT JOIN branches b ON i.branch_id = b.id
    LEFT JOIN users u ON i.created_by = u.id
    WHERE i.organization_id = @organization_id
    AND i.invoice_date >= @start_date
    AND i.invoice_date <= @end_date
    AND i.is_cancelled = 0
    AND i.invoice_type = N'مبيعات'
    AND (@branch_id IS NULL OR i.branch_id = @branch_id)
    ORDER BY i.invoice_date DESC;

    -- إجماليات التقرير
    SELECT
        COUNT(*) AS total_invoices,
        SUM(subtotal) AS total_subtotal,
        SUM(tax_amount) AS total_tax,
        SUM(total_amount) AS total_amount,
        SUM(paid_amount) AS total_paid
    FROM invoices
    WHERE organization_id = @organization_id
    AND invoice_date >= @start_date
    AND invoice_date <= @end_date
    AND is_cancelled = 0
    AND invoice_type = N'مبيعات'
    AND (@branch_id IS NULL OR branch_id = @branch_id);
END
GO

-- =====================================================
-- إجراء الحصول على تقرير المخزون
-- =====================================================
IF OBJECT_ID('sp_get_inventory_report', 'P') IS NOT NULL
    DROP PROCEDURE sp_get_inventory_report;
GO

CREATE PROCEDURE sp_get_inventory_report
    @organization_id UNIQUEIDENTIFIER,
    @branch_id UNIQUEIDENTIFIER = NULL
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        p.id,
        p.name,
        p.barcode,
        p.sku,
        c.name AS category_name,
        b.name AS branch_name,
        i.quantity,
        i.reserved_quantity,
        i.available_quantity,
        p.min_stock_level,
        p.cost_price,
        p.selling_price,
        (i.quantity * p.cost_price) AS total_cost_value,
        (i.quantity * p.selling_price) AS total_selling_value,
        CASE
            WHEN i.available_quantity <= 0 THEN N'نفذت الكمية'
            WHEN i.available_quantity <= p.min_stock_level THEN N'كمية منخفضة'
            ELSE N'متوفر'
        END AS stock_status
    FROM products p
    LEFT JOIN categories c ON p.category_id = c.id
    LEFT JOIN inventory i ON p.id = i.product_id
    LEFT JOIN branches b ON i.branch_id = b.id
    WHERE p.organization_id = @organization_id
    AND p.is_active = 1
    AND (@branch_id IS NULL OR i.branch_id = @branch_id)
    ORDER BY p.name;
END
GO

PRINT 'Stored procedures created successfully!';
PRINT 'تم إنشاء الإجراءات المخزنة بنجاح';
GO
