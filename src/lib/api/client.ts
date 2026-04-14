/**
 * عميل API المركزي: عنوان الخادم، تنفيذ الطلبات، ومعالجة الأخطاء.
 * يُستورد من قبل جميع ملفات الـ endpoints.
 */

const API_BASE_URL = import.meta.env.VITE_API_URL || 'https://localhost:7209/api';

export function getApiBaseUrl(): string {
  return API_BASE_URL;
}

/**
 * تنفيذ طلب HTTP إلى الـ API
 */
export async function apiRequest<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;

  const config: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  };

  const token = localStorage.getItem('auth_token');
  if (token) {
    config.headers = {
      ...config.headers,
      Authorization: `Bearer ${token}`,
    };
    console.log('🔑 Token found, sending request to:', url);
  } else {
    console.warn('⚠️ No auth token found in localStorage. API request may fail if authentication is required.');
  }

  try {
    const response = await fetch(url, config);

    if (!response.ok) {
      let errorMessage = `HTTP error! status: ${response.status}`;
      let errorDetails: unknown = null;
      try {
        const errorData = await response.json();
        errorDetails = errorData;
        const errorsObj = (errorData as { errors?: Record<string, unknown> }).errors;
        const errorsText =
          errorsObj && typeof errorsObj === 'object'
            ? Object.entries(errorsObj)
                .map(([, v]) => (Array.isArray(v) ? v.join(', ') : String(v)))
                .join('; ')
            : null;
        const d =
          (errorData as { detail?: string }).detail ??
          (errorData as { Detail?: string }).Detail;
        const title = (errorData as { title?: string }).title;
        const composed =
          title && d && d !== title ? `${title}: ${d}` : d || title || null;
        errorMessage =
          errorsText ||
          (errorData as { error?: string }).error ||
          (errorData as { message?: string }).message ||
          (errorData as { Message?: string }).Message ||
          composed ||
          errorMessage;
      } catch {
        const text = await response.text().catch(() => '');
        errorMessage = text || errorMessage;
      }

      console.error(`❌ API Error [${response.status}]:`, errorMessage);
      console.error('❌ Error Details:', errorDetails);
      console.error('❌ Request URL:', url);
      if (config.body && typeof config.body === 'string') {
        try {
          console.error('❌ Request Body:', JSON.parse(config.body));
        } catch {
          console.error('❌ Request Body:', config.body);
        }
      }
      throw new Error(errorMessage);
    }

    if (response.status === 204) {
      return {} as T;
    }

    const text = await response.text();
    return text ? (JSON.parse(text) as T) : ({} as T);
  } catch (error: unknown) {
    if (error instanceof Error) {
      if (error.message === 'Failed to fetch' || error.name === 'TypeError') {
        console.error('Network/CORS Error:', error);
        throw new Error('فشل الاتصال بالخادم. تأكد من أن الـ API يعمل وأن CORS مفعّل.');
      }
    }
    console.error('API request error:', error);
    throw error;
  }
}

/**
 * غلاف استجابة API الشائع
 */
export interface ApiResponse<T> {
  success: boolean;
  message: string;
  data: T;
  errors?: string[];
}
