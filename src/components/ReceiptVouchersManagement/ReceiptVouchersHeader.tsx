import React from 'react';
import { Inbox } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface ReceiptVouchersHeaderProps {
  language: 'ar' | 'en';
  onNewVoucher: () => void;
  onClose?: () => void;
}

export function ReceiptVouchersHeader({
  language,
  onNewVoucher,
  onClose,
}: ReceiptVouchersHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Inbox className="w-8 h-8" />}
      title={isRTL ? 'سندات القبض' : 'Receipt Vouchers'}
      subtitle={isRTL ? 'إدارة سندات القبض والإيرادات المالية' : 'Manage receipt vouchers and financial incomes'}
      addLabel={isRTL ? 'سند جديد' : 'New Voucher'}
      onAddClick={onNewVoucher}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
