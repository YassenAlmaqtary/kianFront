import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { getConnection, executeQuery, executeProcedure } from './database.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', message: 'Server is running' });
});

// ============================================
// Authentication Endpoints
// ============================================

// تسجيل الدخول
app.post('/api/auth/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ error: 'البريد الإلكتروني وكلمة المرور مطلوبان' });
    }

    // استدعاء Stored Procedure للمصادقة
    const result = await executeProcedure('sp_LoginUser', {
      email: { type: 'NVARCHAR', value: email },
      password: { type: 'NVARCHAR', value: password }
    });

    if (result && result.length > 0) {
      const user = result[0];
      res.json({
        user: {
          id: user.id,
          email: user.email,
          full_name: user.full_name,
          role: user.role
        },
        token: user.token || 'temp-token' // في الإنتاج استخدم JWT
      });
    } else {
      res.status(401).json({ error: 'البريد الإلكتروني أو كلمة المرور غير صحيحة' });
    }
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء تسجيل الدخول' });
  }
});

// تسجيل مستخدم جديد
app.post('/api/auth/register', async (req, res) => {
  try {
    const { email, password, full_name, role } = req.body;

    if (!email || !password || !full_name) {
      return res.status(400).json({ error: 'جميع الحقول مطلوبة' });
    }

    const result = await executeProcedure('sp_RegisterUser', {
      email: { type: 'NVARCHAR', value: email },
      password: { type: 'NVARCHAR', value: password },
      full_name: { type: 'NVARCHAR', value: full_name },
      role: { type: 'NVARCHAR', value: role || 'employee' }
    });

    res.json({ message: 'تم التسجيل بنجاح', user: result });
  } catch (error) {
    console.error('Register error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء التسجيل' });
  }
});

// ============================================
// Invoices Endpoints
// ============================================

// الحصول على جميع الفواتير
app.get('/api/invoices', async (req, res) => {
  try {
    const { type, organization_id } = req.query;

    let query = 'SELECT * FROM invoices WHERE 1=1';
    const params = {};

    if (type) {
      query += ' AND type = @type';
      params.type = type;
    }

    if (organization_id) {
      query += ' AND organization_id = @organization_id';
      params.organization_id = organization_id;
    }

    query += ' ORDER BY created_at DESC';

    const invoices = await executeQuery(query, params);
    res.json(invoices);
  } catch (error) {
    console.error('Get invoices error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء جلب الفواتير' });
  }
});

// الحصول على فاتورة واحدة
app.get('/api/invoices/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const invoices = await executeQuery(
      'SELECT * FROM invoices WHERE id = @id',
      { id }
    );

    if (invoices.length === 0) {
      return res.status(404).json({ error: 'الفاتورة غير موجودة' });
    }

    res.json(invoices[0]);
  } catch (error) {
    console.error('Get invoice error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء جلب الفاتورة' });
  }
});

// إنشاء فاتورة جديدة
app.post('/api/invoices', async (req, res) => {
  try {
    const invoice = req.body;

    const result = await executeProcedure('sp_CreateInvoice', {
      organization_id: { type: 'UNIQUEIDENTIFIER', value: invoice.organization_id },
      customer_id: { type: 'UNIQUEIDENTIFIER', value: invoice.customer_id },
      type: { type: 'NVARCHAR', value: invoice.type },
      total: { type: 'DECIMAL', value: invoice.total },
      items: { type: 'NVARCHAR', value: JSON.stringify(invoice.items) }
    });

    res.json({ message: 'تم إنشاء الفاتورة بنجاح', invoice: result });
  } catch (error) {
    console.error('Create invoice error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء إنشاء الفاتورة' });
  }
});

// ============================================
// Products Endpoints
// ============================================

// الحصول على جميع المنتجات
app.get('/api/products', async (req, res) => {
  try {
    const { organization_id, category_id } = req.query;

    let query = 'SELECT * FROM products WHERE 1=1';
    const params = {};

    if (organization_id) {
      query += ' AND organization_id = @organization_id';
      params.organization_id = organization_id;
    }

    if (category_id) {
      query += ' AND category_id = @category_id';
      params.category_id = category_id;
    }

    query += ' ORDER BY name';

    const products = await executeQuery(query, params);
    res.json(products);
  } catch (error) {
    console.error('Get products error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء جلب المنتجات' });
  }
});

// ============================================
// Customers Endpoints
// ============================================

// الحصول على جميع العملاء
app.get('/api/customers', async (req, res) => {
  try {
    const { organization_id } = req.query;

    let query = 'SELECT * FROM customers WHERE 1=1';
    const params = {};

    if (organization_id) {
      query += ' AND organization_id = @organization_id';
      params.organization_id = organization_id;
    }

    query += ' ORDER BY name';

    const customers = await executeQuery(query, params);
    res.json(customers);
  } catch (error) {
    console.error('Get customers error:', error);
    res.status(500).json({ error: 'حدث خطأ أثناء جلب العملاء' });
  }
});

// ============================================
// Start Server
// ============================================

app.listen(PORT, () => {
  console.log(`🚀 Server running on http://localhost:${PORT}`);
  console.log(`📊 Connected to SQL Server: ${process.env.DB_SERVER || 'localhost'}`);
});










