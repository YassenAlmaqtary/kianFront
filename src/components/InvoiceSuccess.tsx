import React from 'react';
import { CheckCircle, Eye, Printer, Download, Send, Mail, ArrowLeft } from 'lucide-react';

interface InvoiceSuccessProps {
  invoiceId: string;
  invoiceNumber: string;
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onViewInvoice: () => void;
  onPrint: () => void;
  onSendWhatsApp: () => void;
  onSendEmail: () => void;
  onClose: () => void;
}

export function InvoiceSuccess({
  invoiceId,
  invoiceNumber,
  language,
  isDarkMode,
  onViewInvoice,
  onPrint,
  onSendWhatsApp,
  onSendEmail,
  onClose
}: InvoiceSuccessProps) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
      <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-2xl w-full max-w-2xl overflow-hidden`}>

        <div className="bg-gradient-to-br from-teal-500 to-teal-600 p-8 text-center text-white">
          <div className="flex justify-center mb-4">
            <div className="bg-white/20 backdrop-blur-sm rounded-full p-4">
              <CheckCircle className="w-20 h-20 text-white" strokeWidth={2.5} />
            </div>
          </div>
          <h2 className="text-3xl font-bold mb-2">
            {language === 'ar' ? 'تم الحفظ بنجاح!' : 'Saved Successfully!'}
          </h2>
          <p className="text-white/90 text-lg">
            {language === 'ar' ? 'رقم الفاتورة:' : 'Invoice Number:'} <span className="font-bold">{invoiceNumber}</span>
          </p>
        </div>

        <div className="p-8">
          <h3 className={`text-xl font-bold mb-6 text-center ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
            {language === 'ar' ? 'ماذا تريد أن تفعل الآن؟' : 'What would you like to do now?'}
          </h3>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-6">
            <button
              onClick={onViewInvoice}
              className={`flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-bold transition-all transform hover:scale-105 ${
                isDarkMode
                  ? 'bg-teal-600 text-white hover:bg-teal-700'
                  : 'bg-gradient-to-r from-teal-500 to-teal-600 text-white hover:from-teal-600 hover:to-teal-700'
              } shadow-lg`}
            >
              <Eye className="w-6 h-6" />
              <span>{language === 'ar' ? 'معاينة الفاتورة' : 'View Invoice'}</span>
            </button>

            <button
              onClick={onPrint}
              className={`flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-bold transition-all transform hover:scale-105 ${
                isDarkMode
                  ? 'bg-gray-700 text-white hover:bg-gray-600'
                  : 'bg-gray-100 text-gray-800 hover:bg-gray-200 border-2 border-gray-300'
              } shadow-md`}
            >
              <Printer className="w-6 h-6" />
              <span>{language === 'ar' ? 'طباعة' : 'Print'}</span>
            </button>

            <button
              onClick={onSendWhatsApp}
              className={`flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-bold transition-all transform hover:scale-105 ${
                isDarkMode
                  ? 'bg-green-700 text-white hover:bg-green-600'
                  : 'bg-green-500 text-white hover:bg-green-600'
              } shadow-lg`}
            >
              <Send className="w-6 h-6" />
              <span>{language === 'ar' ? 'إرسال واتساب' : 'Send WhatsApp'}</span>
            </button>

            <button
              onClick={onSendEmail}
              className={`flex items-center justify-center gap-3 px-6 py-4 rounded-xl font-bold transition-all transform hover:scale-105 ${
                isDarkMode
                  ? 'bg-blue-700 text-white hover:bg-blue-600'
                  : 'bg-blue-500 text-white hover:bg-blue-600'
              } shadow-lg`}
            >
              <Mail className="w-6 h-6" />
              <span>{language === 'ar' ? 'إرسال إيميل' : 'Send Email'}</span>
            </button>
          </div>

          <div className={`p-4 rounded-xl mb-6 ${
            isDarkMode ? 'bg-gray-700' : 'bg-blue-50 border-2 border-blue-200'
          }`}>
            <p className={`text-sm text-center ${isDarkMode ? 'text-gray-300' : 'text-blue-800'}`}>
              {language === 'ar'
                ? 'يمكنك معاينة الفاتورة أو طباعتها أو إرسالها للعميل عبر الواتساب أو الإيميل'
                : 'You can preview, print, or send the invoice to the customer via WhatsApp or Email'}
            </p>
          </div>

          <button
            onClick={onClose}
            className={`w-full py-4 rounded-xl font-bold transition-colors flex items-center justify-center gap-2 ${
              isDarkMode
                ? 'bg-gray-700 text-white hover:bg-gray-600'
                : 'bg-gray-200 text-gray-800 hover:bg-gray-300'
            }`}
          >
            <ArrowLeft className="w-5 h-5" />
            <span>{language === 'ar' ? 'العودة للقائمة' : 'Back to List'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
