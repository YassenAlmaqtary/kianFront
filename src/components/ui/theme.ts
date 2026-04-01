/**
 * توكنات التصميم الموحدة لواجهات النظام
 * Design tokens for consistent UI across the app
 */

/** لون التمييز الرئيسي للنظام (وردي/زهري) - افتراضي للمكونات غير المصنفة */
export const accent = {
  gradient: 'bg-gradient-to-r from-rose-500 to-pink-600',
  gradientHover: 'hover:from-rose-600 hover:to-pink-700',
  ring: 'focus:ring-rose-500',
  checkbox: 'text-rose-600 focus:ring-rose-500',
} as const;

/** أقسام القائمة: محاسبة (أخضر)، مخزون (أحمر)، مبيعات (أخضر مزرق)، إعدادات (أسود) */
export type SectionColor = 'accounting' | 'inventory' | 'sales' | 'settings';

/** إعادة تصدير ثيم الأقسام من مكان واحد - تغيير الألوان في styles/sectionTheme.ts */
export {
  getSectionTheme,
  sectionThemes,
  type SectionId,
  type SectionTheme,
} from '../../styles/sectionTheme';

/** تدرج لون الهيدر حسب القسم (للتوافق مع الاستخدام القديم) */
export const sectionGradient: Record<SectionColor, string> = {
  accounting: 'bg-gradient-to-r from-green-500 to-emerald-600',
  inventory: 'bg-gradient-to-r from-red-500 to-rose-600',
  sales: 'bg-gradient-to-r from-emerald-500 to-teal-600',
  settings: 'bg-gradient-to-r from-gray-800 to-gray-900',
};

/** إرجاع كلاس تدرج الهيدر حسب القسم أو الافتراضي */
export function getHeaderGradient(section?: SectionColor | null): string {
  return section ? sectionGradient[section] : accent.gradient;
}

/** طبقة التعتيم الموحدة لجميع النوافذ المنبثقة */
export const overlay = 'fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4';

/** فوق `overlay` — عند فتح نافذة ثانية فوق قائمة إدارة (مثل فاتورة جديدة من قائمة الفواتير) */
export const overlayStack = 'fixed inset-0 bg-black/50 backdrop-blur-sm z-[60] flex items-center justify-center p-4';

/** محتوى النافذة المنبثقة (بطاقة) */
export const modalCard = 'bg-white dark:bg-slate-900 rounded-2xl shadow-2xl w-full max-h-[90vh] overflow-hidden flex flex-col';

/** حجم أقصى للوحة إدارة (قوائم وجداول) */
export const managementMaxWidth = 'max-w-7xl';

/** هامش المحتوى الداخلي للوحة إدارة */
export const contentPadding = 'p-6 sm:p-8';

/** حقول النماذج */
export const form = {
  input:
    'w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-colors',
  select:
    'w-full px-4 py-2.5 border border-gray-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-colors',
  label: (isRTL: boolean) =>
    `block text-sm font-medium text-gray-700 dark:text-slate-200 mb-2 ${isRTL ? 'text-right' : ''}`,
  sectionTitle: (isRTL: boolean) =>
    `text-lg font-semibold text-gray-900 dark:text-white mb-4 ${isRTL ? 'text-right' : ''}`,
};

/** أزرار */
export const button = {
  primary:
    'flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium text-white bg-gradient-to-r from-rose-500 to-pink-600 hover:from-rose-600 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl disabled:opacity-60 disabled:pointer-events-none',
  secondary:
    'flex items-center justify-center gap-2 px-6 py-3 rounded-xl font-medium text-gray-700 dark:text-slate-200 bg-gray-200 dark:bg-slate-700 hover:bg-gray-300 dark:hover:bg-slate-600 transition-colors disabled:opacity-60 disabled:pointer-events-none',
  headerAction:
    'flex items-center gap-2 bg-white/20 hover:bg-white/30 text-white px-5 py-2.5 rounded-xl transition-all font-medium',
  icon: 'p-2 hover:bg-white/20 rounded-xl transition-colors',
};

/** شريط البحث في لوحات الإدارة */
export const searchInput = (isRTL: boolean) =>
  `w-full ${isRTL ? 'pr-12 pl-4' : 'pl-12 pr-4'} py-3 border border-gray-300 dark:border-slate-700 rounded-xl bg-white dark:bg-slate-800 text-gray-900 dark:text-white focus:ring-2 focus:ring-rose-500 focus:border-transparent transition-colors`;

/** بطاقة الجدول (الوعاء حول الجدول) */
export const tableCard = 'bg-white dark:bg-slate-800 rounded-2xl border border-gray-200 dark:border-slate-700 shadow-sm overflow-hidden';

/** رسالة خطأ موحدة */
export const errorAlert = 'rounded-xl border border-red-300 dark:border-red-700 bg-red-50 dark:bg-red-900/20 text-red-800 dark:text-red-300 px-4 py-3 text-sm';
