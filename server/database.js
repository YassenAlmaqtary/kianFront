import sql from 'mssql';
import dotenv from 'dotenv';

dotenv.config();

// إعدادات الاتصال بقاعدة البيانات
const config = {
  server: process.env.DB_SERVER || 'localhost',
  database: process.env.DB_NAME || 'KAYAN_ERP',
  user: process.env.DB_USER || 'sa',
  password: process.env.DB_PASSWORD || '',
  options: {
    encrypt: process.env.DB_ENCRYPT === 'true', // للاتصال بـ Azure
    trustServerCertificate: process.env.DB_TRUST_CERT === 'true' || true, // للتطوير المحلي
    enableArithAbort: true,
  },
  pool: {
    max: 10,
    min: 0,
    idleTimeoutMillis: 30000
  }
};

let pool = null;

/**
 * الحصول على اتصال قاعدة البيانات
 */
export async function getConnection() {
  try {
    if (!pool) {
      pool = await sql.connect(config);
      console.log('✅ Connected to SQL Server');
    }
    return pool;
  } catch (error) {
    console.error('❌ Database connection error:', error);
    throw error;
  }
}

/**
 * تنفيذ استعلام SQL
 */
export async function executeQuery(query, params = {}) {
  try {
    const connection = await getConnection();
    const request = connection.request();

    // إضافة المعاملات
    Object.keys(params).forEach(key => {
      request.input(key, params[key]);
    });

    const result = await request.query(query);
    return result.recordset;
  } catch (error) {
    console.error('Query execution error:', error);
    throw error;
  }
}

/**
 * تنفيذ Stored Procedure
 */
export async function executeProcedure(procedureName, params = {}) {
  try {
    const connection = await getConnection();
    const request = connection.request();

    // إضافة المعاملات
    Object.keys(params).forEach(key => {
      const param = params[key];
      if (typeof param === 'object' && param.type && param.value !== undefined) {
        // إذا كان المعامل كائن يحتوي على type و value
        request.input(key, getSqlType(param.type), param.value);
      } else {
        // إذا كان المعامل قيمة مباشرة
        request.input(key, param);
      }
    });

    const result = await request.execute(procedureName);
    return result.recordset;
  } catch (error) {
    console.error(`Procedure ${procedureName} execution error:`, error);
    throw error;
  }
}

/**
 * تحويل نوع البيانات من نص إلى نوع SQL
 */
function getSqlType(typeString) {
  const typeMap = {
    'INT': sql.Int,
    'BIGINT': sql.BigInt,
    'NVARCHAR': sql.NVarChar,
    'VARCHAR': sql.VarChar,
    'DECIMAL': sql.Decimal,
    'FLOAT': sql.Float,
    'BIT': sql.Bit,
    'DATETIME': sql.DateTime,
    'DATETIME2': sql.DateTime2,
    'UNIQUEIDENTIFIER': sql.UniqueIdentifier,
    'TEXT': sql.Text,
    'NTEXT': sql.NText,
  };

  return typeMap[typeString.toUpperCase()] || sql.NVarChar;
}

/**
 * إغلاق الاتصال
 */
export async function closeConnection() {
  try {
    if (pool) {
      await pool.close();
      pool = null;
      console.log('✅ Database connection closed');
    }
  } catch (error) {
    console.error('Error closing connection:', error);
  }
}

// إغلاق الاتصال عند إغلاق التطبيق
process.on('SIGINT', async () => {
  await closeConnection();
  process.exit(0);
});

process.on('SIGTERM', async () => {
  await closeConnection();
  process.exit(0);
});










