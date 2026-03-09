import { CreditCard } from 'lucide-react';
import { ManagementHeader } from '../ui';
import { usePermission } from '../../hooks/usePermission';
import { PERMISSIONS } from '../../config/permissionKeys';

interface PaymentMethodHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function PaymentMethodHeader({ language, onAddClick, onClose }: PaymentMethodHeaderProps) {
  const isRTL = language === 'ar';
  const { allowed: canAdd } = usePermission('payment-methods', PERMISSIONS.ADD);
  return (
    <ManagementHeader
      icon={<CreditCard className="w-8 h-8" />}
      title={isRTL ? 'إدارة طرق الدفع' : 'Payment Methods Management'}
      subtitle={isRTL ? 'إدارة وإضافة طرق الدفع المختلفة في النظام' : 'Manage and add different payment methods in the system'}
      addLabel={canAdd ? (isRTL ? 'إضافة طريقة دفع' : 'Add Payment Method') : undefined}
      onAddClick={canAdd ? onAddClick : undefined}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
