/**
 * Utility Functions لمعالجة الأخطاء
 */

interface ErrorHandlerOptions {
  language?: 'ar' | 'en';
  defaultMessage?: string;
}

/**
 * معالجة أخطاء API وتحويلها إلى رسائل مفهومة
 */
export function handleApiError(error: any, options: ErrorHandlerOptions = {}): string {
  const { language = 'ar', defaultMessage } = options;
  const isRTL = language === 'ar';

  if (!error) {
    return defaultMessage || (isRTL ? 'حدث خطأ غير معروف' : 'Unknown error occurred');
  }

  // إذا كان الخطأ يحتوي على رسالة
  if (error.message) {
    let errorMsg = error.message;

    // معالجة أخطاء المصادقة
    if (errorMsg.includes('401') || errorMsg.includes('Unauthorized')) {
      return isRTL
        ? 'خطأ في المصادقة (401). التوكن منتهي الصلاحية أو غير صالح. يرجى تسجيل الدخول مرة أخرى.'
        : 'Authentication error (401). Token expired or invalid. Please login again.';
    }

    // معالجة أخطاء الشبكة
    if (errorMsg.includes('Failed to fetch') || errorMsg.includes('Network')) {
      return isRTL
        ? 'فشل الاتصال بالخادم. تأكد من أن الـ API يعمل وأن CORS مفعّل.'
        : 'Failed to connect to server. Make sure the API is running and CORS is enabled.';
    }

    return errorMsg;
  }

  // إذا كان الخطأ نصاً مباشراً
  if (typeof error === 'string') {
    return error;
  }

  return defaultMessage || (isRTL ? 'فشل في تنفيذ العملية' : 'Failed to execute operation');
}

/**
 * التحقق من وجود توكن المصادقة
 */
export function checkAuthToken(): boolean {
  const token = localStorage.getItem('auth_token');
  return !!token;
}

/**
 * الحصول على رسالة خطأ عند عدم وجود توكن
 */
export function getNoTokenError(language: 'ar' | 'en' = 'ar'): string {
  return language === 'ar'
    ? 'يجب تسجيل الدخول أولاً. التوكن غير موجود.'
    : 'Please login first. Token not found.';
}
