import React from 'react';
import { Edit, Trash2, Loader2, CreditCard } from 'lucide-react';
import { PermissionGate } from '../PermissionGate';
import { PERMISSIONS } from '../../config/permissionKeys';
import { PaymentType } from '../../types/paymentMethods';

interface PaymentMethodsTableProps {
  paymentTypes: PaymentType[];
  language: 'ar' | 'en';
  isDarkMode: boolean;
  loading: boolean;
  deleting: number | null;
  getAccountName: (accountId?: number) => string;
  onEdit: (paymentType: PaymentType) => void;
  onDelete: (paymentType: PaymentType) => void;
}

export function PaymentMethodsTable({
  paymentTypes,
  language,
  isDarkMode,
  loading,
  deleting,
  getAccountName,
  onEdit,
  onDelete,
}: PaymentMethodsTableProps) {
  const isRTL = language === 'ar';

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Loader2 className="w-8 h-8 animate-spin text-emerald-500" />
      </div>
    );
  }

  if (paymentTypes.length === 0) {
    return (
      <div className={`text-center py-20 ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
        <CreditCard className="w-16 h-16 mx-auto mb-4 opacity-50" />
        <p className="text-lg">{isRTL ? 'لا توجد طرق دفع' : 'No payment methods found'}</p>
      </div>
    );
  }

  return (
    <div className={`rounded-2xl overflow-hidden border-2 ${isDarkMode ? 'border-slate-700 bg-slate-800/30' : 'border-slate-200 bg-white shadow-lg'}`}>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className={isDarkMode ? 'bg-slate-800/80' : 'bg-gradient-to-r from-emerald-50 to-teal-50'}>
            <tr>
              <th className={`px-6 py-4 text-right font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                #
              </th>
              <th className={`px-6 py-4 text-right font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                {isRTL ? 'اسم طريقة الدفع' : 'Payment Type Name'}
              </th>
              <th className={`px-6 py-4 text-right font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                {isRTL ? 'الحساب الافتراضي' : 'Default Account'}
              </th>
              <th className={`px-6 py-4 text-center font-bold ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>
                {isRTL ? 'الإجراءات' : 'Actions'}
              </th>
            </tr>
          </thead>
          <tbody>
            {paymentTypes.map((paymentType, index) => (
              <tr
                key={paymentType.paymentTypeId}
                className={`border-b ${isDarkMode ? 'border-slate-700 hover:bg-slate-800/50' : 'border-slate-100 hover:bg-slate-50'} transition-colors`}
              >
                <td className={`px-6 py-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'} font-medium`}>
                  {index + 1}
                </td>
                <td className={`px-6 py-4 ${isDarkMode ? 'text-white' : 'text-slate-900'} font-semibold`}>
                  {paymentType.paymentTypeName}
                </td>
                <td className={`px-6 py-4 ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                  {getAccountName(paymentType.defaultAccountId)}
                </td>
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center gap-2">
                    <PermissionGate moduleKey="payment-methods" permissionKey={PERMISSIONS.EDIT}>
                      <button
                        onClick={() => onEdit(paymentType)}
                        className={`p-2 rounded-lg transition-all ${
                          isDarkMode
                            ? 'bg-blue-600/20 hover:bg-blue-600/30 text-blue-400'
                            : 'bg-blue-50 hover:bg-blue-100 text-blue-600'
                        }`}
                        title={isRTL ? 'تعديل' : 'Edit'}
                      >
                        <Edit className="w-4 h-4" />
                      </button>
                    </PermissionGate>
                    <PermissionGate moduleKey="payment-methods" permissionKey={PERMISSIONS.DELETE}>
                      <button
                        onClick={() => onDelete(paymentType)}
                        disabled={deleting === paymentType.paymentTypeId}
                        className={`p-2 rounded-lg transition-all ${
                          deleting === paymentType.paymentTypeId
                            ? 'opacity-50 cursor-not-allowed'
                            : isDarkMode
                            ? 'bg-red-600/20 hover:bg-red-600/30 text-red-400'
                            : 'bg-red-50 hover:bg-red-100 text-red-600'
                        }`}
                        title={isRTL ? 'حذف' : 'Delete'}
                      >
                        {deleting === paymentType.paymentTypeId ? (
                          <Loader2 className="w-4 h-4 animate-spin" />
                        ) : (
                          <Trash2 className="w-4 h-4" />
                        )}
                      </button>
                    </PermissionGate>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
