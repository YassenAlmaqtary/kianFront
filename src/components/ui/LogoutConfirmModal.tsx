import React from 'react';
import { AlertCircle, LogOut } from 'lucide-react';

interface LogoutConfirmModalProps {
  language: 'en' | 'ar';
  isDarkMode: boolean;
  onCancel: () => void;
  onConfirm: () => void;
}

export function LogoutConfirmModal({
  language,
  isDarkMode,
  onCancel,
  onConfirm,
}: LogoutConfirmModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div
        className={`relative max-w-md w-full ${isDarkMode
          ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-2 border-red-500/30'
          : 'bg-gradient-to-br from-white via-red-50 to-white border-2 border-red-400/50'
          } rounded-3xl shadow-2xl overflow-hidden transform transition-all duration-500 scale-100 hover:scale-[1.02]`}
      >
        <div className="absolute top-0 left-0 right-0 h-2 bg-gradient-to-r from-red-500 via-rose-500 to-pink-600"></div>

        <div className="p-8">
          <div className="flex flex-col items-center text-center space-y-6">
            <div className="relative">
              <div className="absolute inset-0 bg-red-500 rounded-full blur-2xl opacity-40 animate-pulse"></div>
              <div className={`relative p-6 rounded-full ${isDarkMode
                ? 'bg-gradient-to-br from-red-600 to-rose-700'
                : 'bg-gradient-to-br from-red-500 to-rose-600'
                } shadow-2xl`}>
                <AlertCircle className="w-16 h-16 text-white" />
              </div>
            </div>

            <div className="space-y-3">
              <h3 className={`text-3xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {language === 'ar' ? 'تأكيد تسجيل الخروج' : 'Confirm Sign Out'}
              </h3>
              <p className={`text-lg ${isDarkMode ? 'text-slate-300' : 'text-slate-700'} leading-relaxed`}>
                {language === 'ar'
                  ? 'هل أنت متأكد من رغبتك في تسجيل الخروج من النظام؟'
                  : 'Are you sure you want to sign out of the system?'}
              </p>
              <p className={`text-sm ${isDarkMode ? 'text-slate-400' : 'text-slate-600'}`}>
                {language === 'ar'
                  ? 'سيتم فقد جميع البيانات غير المحفوظة'
                  : 'All unsaved data will be lost'}
              </p>
            </div>

            <div className="flex gap-4 w-full pt-4">
              <button
                onClick={onCancel}
                className={`flex-1 px-6 py-4 rounded-2xl font-black text-lg transition-all duration-300 transform hover:scale-105 ${isDarkMode
                  ? 'bg-gradient-to-r from-slate-700 to-slate-800 hover:from-slate-600 hover:to-slate-700 text-white'
                  : 'bg-gradient-to-r from-slate-200 to-slate-300 hover:from-slate-300 hover:to-slate-400 text-slate-900'
                  } shadow-lg hover:shadow-2xl`}
              >
                {language === 'ar' ? 'إلغاء' : 'Cancel'}
              </button>

              <button
                onClick={onConfirm}
                className="flex-1 px-6 py-4 bg-gradient-to-r from-red-500 via-rose-500 to-pink-600 hover:from-red-600 hover:via-rose-600 hover:to-pink-700 text-white rounded-2xl font-black text-lg shadow-lg hover:shadow-2xl hover:shadow-red-500/50 transition-all duration-300 transform hover:scale-105 flex items-center justify-center gap-2"
              >
                <LogOut className="w-5 h-5" />
                <span>{language === 'ar' ? 'تسجيل الخروج' : 'Sign Out'}</span>
              </button>
            </div>
          </div>
        </div>

        <div className={`h-1 ${isDarkMode
          ? 'bg-gradient-to-r from-slate-800 via-red-900 to-slate-800'
          : 'bg-gradient-to-r from-red-100 via-rose-200 to-red-100'
          }`}></div>
      </div>
    </div>
  );
}
