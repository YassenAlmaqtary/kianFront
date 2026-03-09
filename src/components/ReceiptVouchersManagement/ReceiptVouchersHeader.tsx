import { Inbox } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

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
  const { allowed: canAdd } = usePermission('receipt-vouchers', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<Inbox className="w-8 h-8" />}
      title={isRTL ? 'سندات القبض' : 'Receipt Vouchers'}
      subtitle={isRTL ? 'إدارة سندات القبض والإيرادات المالية' : 'Manage receipt vouchers and financial incomes'}
      addLabel={canAdd ? (isRTL ? 'سند جديد' : 'New Voucher') : undefined}
      onAddClick={canAdd ? onNewVoucher : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
