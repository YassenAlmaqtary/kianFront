import React from 'react';
import { DollarSign } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface PaymentVouchersHeaderProps {
  language: 'ar' | 'en';
  onNewVoucher: () => void;
  onClose?: () => void;
}

export function PaymentVouchersHeader({
  language,
  onNewVoucher,
  onClose,
}: PaymentVouchersHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<DollarSign className="w-8 h-8" />}
      title={isRTL ? 'سندات الصرف' : 'Payment Vouchers'}
      subtitle={isRTL ? 'إدارة سندات الصرف والمدفوعات المالية' : 'Manage payment vouchers and financial disbursements'}
      addLabel={isRTL ? 'سند جديد' : 'New Voucher'}
      onAddClick={onNewVoucher}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
