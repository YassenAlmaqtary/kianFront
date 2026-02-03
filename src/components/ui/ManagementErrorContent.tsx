import React from 'react';
import { errorAlert } from './theme';

function handleLoginAgain() {
  localStorage.removeItem('auth_token');
  localStorage.removeItem('user');
  window.location.reload();
}

function isAuthError(error: string): boolean {
  return (
    error.includes('401') ||
    error.includes('Unauthorized') ||
    error.includes('المصادقة') ||
    error.toLowerCase().includes('token')
  );
}

/**
 * محتوى خطأ موحد للوحات الإدارة.
 * عند خطأ 401/المصادقة يعرض رسالة الخطأ + زر "تسجيل الدخول مرة أخرى"، وإلا يعرض النص فقط.
 * استخدمه: error={managementErrorContent(error, isRTL)} أو لعرض في مكان مخصص: {managementErrorContent(error, isRTL) && <div className="mb-4">{managementErrorContent(error, isRTL)}</div>}
 */
export function managementErrorContent(
  error: string | null,
  isRTL: boolean
): React.ReactNode {
  if (!error) return null;
  if (isAuthError(error)) {
    return (
      <div className={`${errorAlert} flex items-center justify-between gap-4 flex-wrap`}>
        <span>{error}</span>
        <button
          type="button"
          onClick={handleLoginAgain}
          className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors whitespace-nowrap"
        >
          {isRTL ? 'تسجيل الدخول مرة أخرى' : 'Login Again'}
        </button>
      </div>
    );
  }
  return <div className={errorAlert}><span>{error}</span></div>;
}
