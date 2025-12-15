/*
╔══════════════════════════════════════════════════════════════╗
║     KAYAN ERP - Authentication Stored Procedures             ║
║         إجراءات المصادقة المخزنة (Stored Procedures)        ║
╚══════════════════════════════════════════════════════════════╝

هذا الملف يحتوي على جميع الـ SPs الخاصة بالمصادقة:
  ✓ تسجيل مستخدم جديد
  ✓ تسجيل الدخول
  ✓ إنشاء جلسة
  ✓ التحقق من الجلسة
  ✓ تحديث الجلسة
  ✓ حذف الجلسة (تسجيل خروج)
  ✓ تغيير كلمة المرور

*/

USE KAYAN_ERP;
GO

PRINT 'جاري إنشاء Stored Procedures للمصادقة...';
GO

-- ════════════════════════════════════════════════════════════
-- 1. تسجيل مستخدم جديد (Sign Up)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_RegisterUser
    @email NVARCHAR(255),
    @password_hash NVARCHAR(255),
    @full_name NVARCHAR(255) = NULL,
    @phone NVARCHAR(20) = NULL,
    @organization_id UNIQUEIDENTIFIER = NULL,
    @new_user_id UNIQUEIDENTIFIER OUTPUT,
    @error_message NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;
    BEGIN TRY
        BEGIN TRANSACTION;

        -- تحقق من وجود البريد
        IF EXISTS (SELECT 1 FROM auth_users WHERE email = @email)
        BEGIN
            SET @error_message = N'البريد الإلكتروني مستخدم بالفعل';
            ROLLBACK TRANSACTION;
            RETURN -1;
        END

        -- إنشاء معرف جديد
        SET @new_user_id = NEWID();

        -- إدراج المستخدم
        INSERT INTO auth_users (id, email, password_hash, phone, email_confirmed, created_at, updated_at)
        VALUES (@new_user_id, @email, @password_hash, @phone, 0, GETDATE(), GETDATE());

        -- إنشاء ملف شخصي
        INSERT INTO profiles (id, email, full_name, organization_id, role, is_active, created_at, updated_at)
        VALUES (@new_user_id, @email, @full_name, @organization_id, 'user', 1, GETDATE(), GETDATE());

        COMMIT TRANSACTION;

        SET @error_message = NULL;
        RETURN 0;
    END TRY
    BEGIN CATCH
        IF @@TRANCOUNT > 0
            ROLLBACK TRANSACTION;

        SET @error_message = ERROR_MESSAGE();
        RETURN -1;
    END CATCH
END
GO

PRINT '✓ sp_RegisterUser';
GO

-- ════════════════════════════════════════════════════════════
-- 2. تسجيل الدخول (Sign In)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_LoginUser
    @email NVARCHAR(255),
    @user_id UNIQUEIDENTIFIER OUTPUT,
    @password_hash NVARCHAR(255) OUTPUT,
    @organization_id UNIQUEIDENTIFIER OUTPUT,
    @role NVARCHAR(50) OUTPUT,
    @full_name NVARCHAR(255) OUTPUT,
    @error_message NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    -- البحث عن المستخدم
    SELECT
        @user_id = u.id,
        @password_hash = u.password_hash,
        @organization_id = p.organization_id,
        @role = p.role,
        @full_name = p.full_name
    FROM auth_users u
    INNER JOIN profiles p ON u.id = p.id
    WHERE u.email = @email
        AND p.is_active = 1;

    IF @user_id IS NULL
    BEGIN
        SET @error_message = N'البريد الإلكتروني أو كلمة المرور غير صحيحة';
        RETURN -1;
    END

    -- تحديث آخر تسجيل دخول
    UPDATE auth_users
    SET last_sign_in_at = GETDATE()
    WHERE id = @user_id;

    SET @error_message = NULL;
    RETURN 0;
END
GO

PRINT '✓ sp_LoginUser';
GO

-- ════════════════════════════════════════════════════════════
-- 3. إنشاء جلسة (Create Session)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_CreateSession
    @user_id UNIQUEIDENTIFIER,
    @token NVARCHAR(500),
    @refresh_token NVARCHAR(500) = NULL,
    @expires_at DATETIMEOFFSET,
    @session_id UNIQUEIDENTIFIER OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    SET @session_id = NEWID();

    INSERT INTO auth_sessions (id, user_id, token, refresh_token, expires_at, created_at, updated_at)
    VALUES (@session_id, @user_id, @token, @refresh_token, @expires_at, GETDATE(), GETDATE());

    RETURN 0;
END
GO

PRINT '✓ sp_CreateSession';
GO

-- ════════════════════════════════════════════════════════════
-- 4. التحقق من صحة الجلسة (Verify Session)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_VerifySession
    @token NVARCHAR(500),
    @user_id UNIQUEIDENTIFIER OUTPUT,
    @organization_id UNIQUEIDENTIFIER OUTPUT,
    @role NVARCHAR(50) OUTPUT,
    @is_valid BIT OUTPUT,
    @error_message NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @expires_at DATETIMEOFFSET;

    -- البحث عن الجلسة
    SELECT
        @user_id = s.user_id,
        @expires_at = s.expires_at,
        @organization_id = p.organization_id,
        @role = p.role
    FROM auth_sessions s
    INNER JOIN profiles p ON s.user_id = p.id
    WHERE s.token = @token;

    -- تحقق من وجود الجلسة
    IF @user_id IS NULL
    BEGIN
        SET @is_valid = 0;
        SET @error_message = N'جلسة غير صالحة';
        RETURN -1;
    END

    -- تحقق من انتهاء الجلسة
    IF @expires_at < GETDATE()
    BEGIN
        SET @is_valid = 0;
        SET @error_message = N'انتهت صلاحية الجلسة';

        -- حذف الجلسة المنتهية
        DELETE FROM auth_sessions WHERE token = @token;

        RETURN -1;
    END

    -- تحديث وقت آخر استخدام
    UPDATE auth_sessions
    SET updated_at = GETDATE()
    WHERE token = @token;

    SET @is_valid = 1;
    SET @error_message = NULL;
    RETURN 0;
END
GO

PRINT '✓ sp_VerifySession';
GO

-- ════════════════════════════════════════════════════════════
-- 5. تحديث الجلسة (Refresh Session)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_RefreshSession
    @refresh_token NVARCHAR(500),
    @new_token NVARCHAR(500),
    @new_refresh_token NVARCHAR(500),
    @new_expires_at DATETIMEOFFSET,
    @success BIT OUTPUT,
    @error_message NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @session_id UNIQUEIDENTIFIER;
    DECLARE @expires_at DATETIMEOFFSET;

    -- البحث عن الجلسة
    SELECT
        @session_id = id,
        @expires_at = expires_at
    FROM auth_sessions
    WHERE refresh_token = @refresh_token;

    IF @session_id IS NULL
    BEGIN
        SET @success = 0;
        SET @error_message = N'رمز التحديث غير صالح';
        RETURN -1;
    END

    -- تحقق من انتهاء الصلاحية
    IF @expires_at < GETDATE()
    BEGIN
        SET @success = 0;
        SET @error_message = N'انتهت صلاحية رمز التحديث';

        -- حذف الجلسة المنتهية
        DELETE FROM auth_sessions WHERE id = @session_id;

        RETURN -1;
    END

    -- تحديث الجلسة
    UPDATE auth_sessions
    SET
        token = @new_token,
        refresh_token = @new_refresh_token,
        expires_at = @new_expires_at,
        updated_at = GETDATE()
    WHERE id = @session_id;

    SET @success = 1;
    SET @error_message = NULL;
    RETURN 0;
END
GO

PRINT '✓ sp_RefreshSession';
GO

-- ════════════════════════════════════════════════════════════
-- 6. حذف الجلسة - تسجيل خروج (Sign Out)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_DeleteSession
    @token NVARCHAR(500)
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM auth_sessions WHERE token = @token;

    RETURN 0;
END
GO

PRINT '✓ sp_DeleteSession';
GO

-- ════════════════════════════════════════════════════════════
-- 7. حذف جميع جلسات المستخدم (Sign Out All Devices)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_DeleteAllUserSessions
    @user_id UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    DELETE FROM auth_sessions WHERE user_id = @user_id;

    RETURN 0;
END
GO

PRINT '✓ sp_DeleteAllUserSessions';
GO

-- ════════════════════════════════════════════════════════════
-- 8. تغيير كلمة المرور (Change Password)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_ChangePassword
    @user_id UNIQUEIDENTIFIER,
    @old_password_hash NVARCHAR(255),
    @new_password_hash NVARCHAR(255),
    @success BIT OUTPUT,
    @error_message NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @current_password_hash NVARCHAR(255);

    -- الحصول على كلمة المرور الحالية
    SELECT @current_password_hash = password_hash
    FROM auth_users
    WHERE id = @user_id;

    IF @current_password_hash IS NULL
    BEGIN
        SET @success = 0;
        SET @error_message = N'المستخدم غير موجود';
        RETURN -1;
    END

    -- التحقق من كلمة المرور القديمة
    -- (يتم التحقق في Node.js باستخدام bcrypt)
    -- هنا نفترض أن التحقق تم بنجاح

    -- تحديث كلمة المرور
    UPDATE auth_users
    SET
        password_hash = @new_password_hash,
        updated_at = GETDATE()
    WHERE id = @user_id;

    -- حذف جميع الجلسات القديمة (للأمان)
    DELETE FROM auth_sessions WHERE user_id = @user_id;

    SET @success = 1;
    SET @error_message = NULL;
    RETURN 0;
END
GO

PRINT '✓ sp_ChangePassword';
GO

-- ════════════════════════════════════════════════════════════
-- 9. إعادة تعيين كلمة المرور (Reset Password)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_ResetPassword
    @email NVARCHAR(255),
    @new_password_hash NVARCHAR(255),
    @success BIT OUTPUT,
    @error_message NVARCHAR(500) OUTPUT
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @user_id UNIQUEIDENTIFIER;

    -- البحث عن المستخدم
    SELECT @user_id = id
    FROM auth_users
    WHERE email = @email;

    IF @user_id IS NULL
    BEGIN
        SET @success = 0;
        SET @error_message = N'البريد الإلكتروني غير موجود';
        RETURN -1;
    END

    -- تحديث كلمة المرور
    UPDATE auth_users
    SET
        password_hash = @new_password_hash,
        updated_at = GETDATE()
    WHERE id = @user_id;

    -- حذف جميع الجلسات القديمة
    DELETE FROM auth_sessions WHERE user_id = @user_id;

    SET @success = 1;
    SET @error_message = NULL;
    RETURN 0;
END
GO

PRINT '✓ sp_ResetPassword';
GO

-- ════════════════════════════════════════════════════════════
-- 10. تنظيف الجلسات المنتهية (Cleanup Expired Sessions)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_CleanupExpiredSessions
AS
BEGIN
    SET NOCOUNT ON;

    DECLARE @deleted_count INT;

    DELETE FROM auth_sessions
    WHERE expires_at < GETDATE();

    SET @deleted_count = @@ROWCOUNT;

    RETURN @deleted_count;
END
GO

PRINT '✓ sp_CleanupExpiredSessions';
GO

-- ════════════════════════════════════════════════════════════
-- 11. الحصول على معلومات المستخدم (Get User Info)
-- ════════════════════════════════════════════════════════════

CREATE OR ALTER PROCEDURE sp_GetUserInfo
    @user_id UNIQUEIDENTIFIER
AS
BEGIN
    SET NOCOUNT ON;

    SELECT
        u.id,
        u.email,
        u.phone,
        u.email_confirmed,
        u.last_sign_in_at,
        u.created_at,
        p.full_name,
        p.full_name_ar,
        p.avatar_url,
        p.role,
        p.organization_id,
        p.branch_id,
        p.is_active,
        p.permissions,
        o.name AS organization_name,
        b.name AS branch_name
    FROM auth_users u
    INNER JOIN profiles p ON u.id = p.id
    LEFT JOIN organizations o ON p.organization_id = o.id
    LEFT JOIN branches b ON p.branch_id = b.id
    WHERE u.id = @user_id;
END
GO

PRINT '✓ sp_GetUserInfo';
GO

-- ════════════════════════════════════════════════════════════
-- ✅ اكتمل إنشاء إجراءات المصادقة!
-- ════════════════════════════════════════════════════════════

PRINT '';
PRINT '╔══════════════════════════════════════════════════════════╗';
PRINT '║       ✅ اكتمل إنشاء Stored Procedures للمصادقة! ✅      ║';
PRINT '╚══════════════════════════════════════════════════════════╝';
PRINT '';
PRINT 'تم إنشاء:';
PRINT '  1. sp_RegisterUser          - تسجيل مستخدم جديد';
PRINT '  2. sp_LoginUser             - تسجيل دخول';
PRINT '  3. sp_CreateSession         - إنشاء جلسة';
PRINT '  4. sp_VerifySession         - التحقق من الجلسة';
PRINT '  5. sp_RefreshSession        - تحديث الجلسة';
PRINT '  6. sp_DeleteSession         - تسجيل خروج';
PRINT '  7. sp_DeleteAllUserSessions - تسجيل خروج من جميع الأجهزة';
PRINT '  8. sp_ChangePassword        - تغيير كلمة المرور';
PRINT '  9. sp_ResetPassword         - إعادة تعيين كلمة المرور';
PRINT ' 10. sp_CleanupExpiredSessions - تنظيف الجلسات المنتهية';
PRINT ' 11. sp_GetUserInfo           - معلومات المستخدم';
PRINT '';
PRINT 'الخطوة التالية: نفذ ملف 02_STORED_PROCEDURES_CRUD.sql';
PRINT '';
GO
