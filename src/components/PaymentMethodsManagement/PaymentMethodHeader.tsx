import React from 'react';
import { CreditCard } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface PaymentMethodHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function PaymentMethodHeader({ language, onAddClick, onClose }: PaymentMethodHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<CreditCard className="w-8 h-8" />}
      title={isRTL ? 'إدارة طرق الدفع' : 'Payment Methods Management'}
      subtitle={isRTL ? 'إدارة وإضافة طرق الدفع المختلفة في النظام' : 'Manage and add different payment methods in the system'}
      addLabel={isRTL ? 'إضافة طريقة دفع' : 'Add Payment Method'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="accounting"
    />
  );
}
