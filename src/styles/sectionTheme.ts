/**
 * ثيم الأقسام - ألوان موحدة حسب القسم
 *
 * تغيير الألوان من هذا الملف فقط يطبق على جميع المكونات في النظام.
 * المكونات التي تستخدم القسم: إدارة الأدوار والصلاحيات، إدارة أنواع الصلاحيات،
 * إدارة الشاشات، ربط المستخدم بالفرع والدور، تبويبات إدارة المستخدمين.
 *
 * الأقسام: settings (الإعدادات والصلاحيات) | accounting (المحاسبة) | inventory (المخزون)
 * لإضافة قسم جديد: أضف ثيمًا في الـ interface ثم في sectionThemes واستخدم getSectionTheme('id') في المكون.
 */

export type SectionId = 'settings' | 'accounting' | 'inventory' | 'sales';

export interface SectionTheme {
  /** تدرج هيدر الشاشة/النافذة */
  header: string;
  /** خلفية أيقونة الهيدر */
  headerIconBg: string;
  /** زر الإغلاق في الهيدر */
  headerCloseHover: string;
  /** تدرج الزر الرئيسي (حفظ، ربط، إضافة دور، إلخ) */
  buttonPrimary: string;
  /** تدرج الزر الرئيسي عند التمرير */
  buttonPrimaryHover: string;
  /** حد ولون التبويب النشط (يتضمن border-b-2) */
  tabActive: string;
  /** لون حد التبويب النشط فقط (للاستخدام مع border-b-2) */
  tabActiveBorderClass: string;
  /** لون نص التبويب غير النشط (وضع داكن) */
  tabInactiveDark: string;
  /** لون نص التبويب غير النشط (وضع فاتح) */
  tabInactiveLight: string;
  /** حد ولون زر ثانوي (تعديل، إضافة دور) */
  buttonSecondary: string;
  /** خلفية زر ثانوي عند التمرير */
  buttonSecondaryHover: string;
  /** حد وحلقة تركيز الحقول */
  inputFocus: string;
  /** لون حدود الخانات المحددة (شبكة صلاحيات، شجرة، صف محدد) */
  selectedRing: string;
  /** خلفية العنصر المحدد (وضع فاتح) */
  selectedBgLight: string;
  /** خلفية العنصر المحدد (وضع داكن) */
  selectedBgDark: string;
  /** لون أيقونة القسم (User, Shield, Key, إلخ) */
  iconAccent: string;
  /** خلفية ونص شارة (افتراضي، نظامي، إلخ) */
  badge: string;
  /** حد التمرير على أزرار (إضافة دور، روابط) */
  linkHoverBorder: string;
  linkHoverText: string;
}

const settingsTheme: SectionTheme = {
  header: 'bg-gradient-to-r from-gray-800 to-gray-900',
  headerIconBg: 'bg-white/20',
  headerCloseHover: 'hover:bg-white/20',
  buttonPrimary: 'bg-gradient-to-r from-gray-700 to-gray-800',
  buttonPrimaryHover: 'hover:from-gray-600 hover:to-gray-700',
  tabActive: 'border-b-2 border-gray-700 text-gray-800 dark:text-gray-200',
  tabActiveBorderClass: 'border-gray-700',
  tabInactiveDark: 'text-slate-400 hover:text-slate-200',
  tabInactiveLight: 'text-slate-600 hover:text-slate-900',
  buttonSecondary: 'border-gray-600 text-gray-700 dark:text-gray-300',
  buttonSecondaryHover: 'hover:bg-gray-100 dark:hover:bg-gray-700/50',
  inputFocus: 'focus:border-gray-600 focus:ring-2 focus:ring-gray-500/20',
  selectedRing: 'ring-gray-500/50',
  selectedBgLight: 'bg-gray-100',
  selectedBgDark: 'bg-gray-700/50',
  iconAccent: 'text-gray-600 dark:text-gray-400',
  badge: 'bg-gray-200 dark:bg-gray-600/50 text-gray-700 dark:text-gray-300',
  linkHoverBorder: 'hover:border-gray-500',
  linkHoverText: 'hover:text-gray-700 dark:hover:text-gray-300',
};

const accountingTheme: SectionTheme = {
  header: 'bg-gradient-to-r from-green-500 to-emerald-600',
  headerIconBg: 'bg-white/20',
  headerCloseHover: 'hover:bg-white/20',
  buttonPrimary: 'bg-gradient-to-r from-green-600 to-emerald-700',
  buttonPrimaryHover: 'hover:from-green-500 hover:to-emerald-600',
  tabActive: 'border-b-2 border-green-600 text-green-700 dark:text-green-300',
  tabActiveBorderClass: 'border-green-600',
  tabInactiveDark: 'text-slate-400 hover:text-slate-200',
  tabInactiveLight: 'text-slate-600 hover:text-slate-900',
  buttonSecondary: 'border-green-600 text-green-700 dark:text-green-300',
  buttonSecondaryHover: 'hover:bg-green-50 dark:hover:bg-green-900/20',
  inputFocus: 'focus:border-green-500 focus:ring-2 focus:ring-green-500/20',
  selectedRing: 'ring-green-500/50',
  selectedBgLight: 'bg-green-50',
  selectedBgDark: 'bg-green-900/30',
  iconAccent: 'text-green-600 dark:text-green-400',
  badge: 'bg-green-200 dark:bg-green-900/50 text-green-700 dark:text-green-300',
  linkHoverBorder: 'hover:border-green-500',
  linkHoverText: 'hover:text-green-700 dark:hover:text-green-300',
};

const inventoryTheme: SectionTheme = {
  header: 'bg-gradient-to-r from-red-500 to-rose-600',
  headerIconBg: 'bg-white/20',
  headerCloseHover: 'hover:bg-white/20',
  buttonPrimary: 'bg-gradient-to-r from-red-600 to-rose-700',
  buttonPrimaryHover: 'hover:from-red-500 hover:to-rose-600',
  tabActive: 'border-b-2 border-red-600 text-red-700 dark:text-red-300',
  tabActiveBorderClass: 'border-red-600',
  tabInactiveDark: 'text-slate-400 hover:text-slate-200',
  tabInactiveLight: 'text-slate-600 hover:text-slate-900',
  buttonSecondary: 'border-red-600 text-red-700 dark:text-red-300',
  buttonSecondaryHover: 'hover:bg-red-50 dark:hover:bg-red-900/20',
  inputFocus: 'focus:border-red-500 focus:ring-2 focus:ring-red-500/20',
  selectedRing: 'ring-red-500/50',
  selectedBgLight: 'bg-red-50',
  selectedBgDark: 'bg-red-900/30',
  iconAccent: 'text-red-600 dark:text-red-400',
  badge: 'bg-red-200 dark:bg-red-900/50 text-red-700 dark:text-red-300',
  linkHoverBorder: 'hover:border-red-500',
  linkHoverText: 'hover:text-red-700 dark:hover:text-red-300',
};

const salesTheme: SectionTheme = {
  header: 'bg-gradient-to-r from-emerald-500 to-teal-600',
  headerIconBg: 'bg-white/20',
  headerCloseHover: 'hover:bg-white/20',
  buttonPrimary: 'bg-gradient-to-r from-emerald-600 to-teal-700',
  buttonPrimaryHover: 'hover:from-emerald-500 hover:to-teal-600',
  tabActive: 'border-b-2 border-emerald-600 text-emerald-700 dark:text-emerald-300',
  tabActiveBorderClass: 'border-emerald-600',
  tabInactiveDark: 'text-slate-400 hover:text-slate-200',
  tabInactiveLight: 'text-slate-600 hover:text-slate-900',
  buttonSecondary: 'border-emerald-600 text-emerald-700 dark:text-emerald-300',
  buttonSecondaryHover: 'hover:bg-emerald-50 dark:hover:bg-emerald-900/20',
  inputFocus: 'focus:border-emerald-500 focus:ring-2 focus:ring-emerald-500/20',
  selectedRing: 'ring-emerald-500/50',
  selectedBgLight: 'bg-emerald-50',
  selectedBgDark: 'bg-emerald-900/30',
  iconAccent: 'text-emerald-600 dark:text-emerald-400',
  badge: 'bg-emerald-200 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300',
  linkHoverBorder: 'hover:border-emerald-500',
  linkHoverText: 'hover:text-emerald-700 dark:hover:text-emerald-300',
};

/** خريطة ثيم كل قسم - غيّر القيم هنا فقط لتطبيق اللون على النظام */
export const sectionThemes: Record<SectionId, SectionTheme> = {
  settings: settingsTheme,
  accounting: accountingTheme,
  inventory: inventoryTheme,
  sales: salesTheme,
};

/** إرجاع ثيم القسم للاستخدام في المكونات */
export function getSectionTheme(section: SectionId): SectionTheme {
  return sectionThemes[section];
}
