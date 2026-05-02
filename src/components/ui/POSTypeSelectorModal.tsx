import React from 'react';
import { Clock, Coffee, ShoppingCart } from 'lucide-react';

interface POSTypeSelectorModalProps {
  language: 'en' | 'ar';
  isDarkMode: boolean;
  onClose: () => void;
  onSelectSupermarket: () => void;
}

export function POSTypeSelectorModal({
  language,
  isDarkMode,
  onClose,
  onSelectSupermarket,
}: POSTypeSelectorModalProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-md z-[9999] flex items-center justify-center p-4 animate-in fade-in duration-300">
      <div
        className={`relative max-w-xl w-full ${isDarkMode
          ? 'bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900'
          : 'bg-gradient-to-br from-white via-emerald-50 to-white'
          } rounded-xl shadow-2xl overflow-hidden transform transition-all duration-500`}
      >
        <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-emerald-500 via-green-500 to-teal-600"></div>

        <div className="p-4">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="relative">
              <div className="absolute inset-0 bg-emerald-500 rounded-full blur-lg opacity-30"></div>
              <div className={`relative p-3 rounded-full ${isDarkMode
                ? 'bg-gradient-to-br from-emerald-600 to-teal-700'
                : 'bg-gradient-to-br from-emerald-500 to-teal-600'
                } shadow-xl`}>
                <ShoppingCart className="w-8 h-8 text-white" />
              </div>
            </div>

            <div className="space-y-1">
              <h3 className={`text-xl font-black ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {language === 'ar' ? 'اختر نوع نقطة البيع' : 'Choose POS Type'}
              </h3>
              <p className={`text-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                {language === 'ar'
                  ? 'اختر النظام المناسب لطبيعة عملك'
                  : 'Choose the system suitable for your business'}
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3 w-full pt-1">
              <button
                onClick={onSelectSupermarket}
                className={`group relative p-4 rounded-xl transition-all duration-300 transform hover:scale-105 overflow-hidden ${isDarkMode
                  ? 'bg-gradient-to-br from-emerald-600 via-green-600 to-teal-700 hover:from-emerald-700 hover:via-green-700 hover:to-teal-800'
                  : 'bg-gradient-to-br from-emerald-500 via-green-500 to-teal-600 hover:from-emerald-600 hover:via-green-600 hover:to-teal-700'
                  } shadow-xl hover:shadow-emerald-500/50`}
              >
                <div className="absolute inset-0 bg-white/10 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>

                <div className="relative flex flex-col items-center space-y-2">
                  <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
                    <ShoppingCart className="w-8 h-8 text-white" />
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-base font-black text-white">
                      {language === 'ar' ? 'سوبر ماركت' : 'Supermarket'}
                    </h4>
                    <p className="text-xs text-white/80 leading-relaxed">
                      {language === 'ar'
                        ? 'نظام البيع بالتجزئة مع الباركود والمخزون'
                        : 'Retail POS with barcode and inventory'}
                    </p>
                  </div>

                  <div className="flex items-center gap-1 text-white/90 text-xs">
                    <div className="w-1.5 h-1.5 bg-white rounded-full animate-pulse"></div>
                    <span className="font-bold text-xs">{language === 'ar' ? 'متاح الآن' : 'Available Now'}</span>
                  </div>
                </div>
              </button>

              <button
                className={`group relative p-4 rounded-xl transition-all duration-300 transform hover:scale-105 overflow-hidden ${isDarkMode
                  ? 'bg-gradient-to-br from-slate-700 via-slate-600 to-slate-700 hover:from-slate-600 hover:via-slate-500 hover:to-slate-600'
                  : 'bg-gradient-to-br from-slate-300 via-slate-200 to-slate-300 hover:from-slate-400 hover:via-slate-300 hover:to-slate-400'
                  } shadow-lg cursor-not-allowed opacity-70`}
                disabled
              >
                <div className="absolute inset-0 bg-white/5"></div>

                <div className="relative flex flex-col items-center space-y-2">
                  <div className="p-3 bg-white/10 rounded-xl backdrop-blur-sm">
                    <Coffee className="w-8 h-8 text-white" />
                  </div>

                  <div className="space-y-1">
                    <h4 className={`text-base font-black ${isDarkMode ? 'text-white' : 'text-slate-800'}`}>
                      {language === 'ar' ? 'مطاعم وكافيهات' : 'Restaurants & Cafes'}
                    </h4>
                    <p className={`text-xs ${isDarkMode ? 'text-slate-300' : 'text-slate-600'} leading-relaxed`}>
                      {language === 'ar'
                        ? 'نظام متخصص للطاولات والطلبات'
                        : 'Specialized system for tables and orders'}
                    </p>
                  </div>

                  <div className={`flex items-center gap-1 ${isDarkMode ? 'text-slate-400' : 'text-slate-600'} text-xs`}>
                    <Clock className="w-3 h-3" />
                    <span className="font-bold text-xs">{language === 'ar' ? 'قريباً' : 'Coming Soon'}</span>
                  </div>
                </div>

                <div className="absolute top-2 right-2">
                  <div className={`px-2 py-0.5 rounded-full text-xs font-bold ${isDarkMode ? 'bg-slate-800 text-slate-300' : 'bg-slate-400 text-white'
                    }`}>
                    {language === 'ar' ? 'قيد التطوير' : 'In Development'}
                  </div>
                </div>
              </button>
            </div>

            <button
              onClick={onClose}
              className={`px-6 py-2 rounded-lg font-semibold text-sm transition-all duration-300 transform hover:scale-105 ${isDarkMode
                ? 'bg-slate-700 hover:bg-slate-600 text-white'
                : 'bg-slate-200 hover:bg-slate-300 text-slate-900'
                } shadow-md mt-2`}
            >
              {language === 'ar' ? 'إلغاء' : 'Cancel'}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
