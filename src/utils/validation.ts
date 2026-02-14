/**
 * Shared validation rules for forms and services
 */

export function required(value: string | number | null | undefined): boolean {
  if (value === null || value === undefined) return false;
  if (typeof value === 'string') return value.trim().length > 0;
  return true;
}

export function requiredMessage(language: 'ar' | 'en' = 'ar'): string {
  return language === 'ar' ? 'هذا الحقل مطلوب' : 'This field is required';
}

export function isNumber(value: string | number): boolean {
  if (typeof value === 'number') return !isNaN(value);
  const n = parseFloat(String(value).trim());
  return !isNaN(n);
}

export function minNumber(value: number, min: number): boolean {
  return typeof value === 'number' && !isNaN(value) && value >= min;
}

export function maxNumber(value: number, max: number): boolean {
  return typeof value === 'number' && !isNaN(value) && value <= max;
}

export function isValidDate(value: string | Date): boolean {
  if (value instanceof Date) return !isNaN(value.getTime());
  const d = new Date(value);
  return !isNaN(d.getTime());
}

export function minLength(value: string, min: number): boolean {
  return typeof value === 'string' && value.trim().length >= min;
}

export function maxLength(value: string, max: number): boolean {
  return typeof value === 'string' && value.length <= max;
}

export function positiveNumber(value: number | string): boolean {
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return typeof n === 'number' && !isNaN(n) && n > 0;
}

export function nonNegativeNumber(value: number | string): boolean {
  const n = typeof value === 'string' ? parseFloat(value) : value;
  return typeof n === 'number' && !isNaN(n) && n >= 0;
}
