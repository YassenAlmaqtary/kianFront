/**
 * استخراج المحتوى المتبقي من api.ts (من سطر 18 إلى النهاية) وكتابة rest.ts
 * يشغّل مرة واحدة: node scripts/split-api.js
 */
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');
const apiPath = path.join(root, 'src/lib/api.ts');
const restPath = path.join(root, 'src/lib/api/endpoints/rest.ts');

const content = fs.readFileSync(apiPath, 'utf8');
const lines = content.split(/\r?\n/);
const restLines = lines.slice(17); // من سطر 18 (فهرس 17)
const restContent =
  `/**
 * بقية الـ API (Invoices, Inventory, Products, ... حتى productGroups)
 * يستورد apiRequest و ApiResponse من العميل المركزي
 */
import { apiRequest, type ApiResponse } from '../client';

` + restLines.join('\n');

fs.writeFileSync(restPath, restContent, 'utf8');
console.log('تم إنشاء rest.ts بنجاح. عدد الأسطر:', restLines.length);
