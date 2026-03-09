import { DollarSign } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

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
  const { allowed: canAdd } = usePermission('payment-vouchers', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<DollarSign className="w-8 h-8" />}
      title={isRTL ? 'سندات الصرف' : 'Payment Vouchers'}
      subtitle={isRTL ? 'إدارة سندات الصرف والمدفوعات المالية' : 'Manage payment vouchers and financial disbursements'}
      addLabel={canAdd ? (isRTL ? 'سند جديد' : 'New Voucher') : undefined}
      onAddClick={canAdd ? onNewVoucher : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
