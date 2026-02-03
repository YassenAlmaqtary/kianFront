/**
 * Utility Functions لتنسيق البيانات
 */

/**
 * تنسيق الأرقام
 */
export function formatNumber(value: number | string, decimals: number = 2): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return '0';
  return num.toFixed(decimals);
}

/**
 * تنسيق العملة
 */
export function formatCurrency(value: number | string, currency: string = 'SAR'): string {
  const num = typeof value === 'string' ? parseFloat(value) : value;
  if (isNaN(num)) return `0 ${currency}`;
  return `${num.toLocaleString('ar-SA')} ${currency}`;
}

/**
 * تنسيق التاريخ
 */
export function formatDate(date: string | Date, locale: string = 'ar-SA'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleDateString(locale);
}

/**
 * تنسيق التاريخ والوقت
 */
export function formatDateTime(date: string | Date, locale: string = 'ar-SA'): string {
  const dateObj = typeof date === 'string' ? new Date(date) : date;
  return dateObj.toLocaleString(locale);
}

/**
 * تقصير النص
 */
export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.substring(0, maxLength) + '...';
}
