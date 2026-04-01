import { Receipt } from 'lucide-react';
import { ManagementHeader } from '../ui';

interface SalesInvoicesHeaderProps {
  language: 'ar' | 'en';
  onAddClick: () => void;
  onClose?: () => void;
}

export function SalesInvoicesHeader({ language, onAddClick, onClose }: SalesInvoicesHeaderProps) {
  const isRTL = language === 'ar';
  return (
    <ManagementHeader
      icon={<Receipt className="w-8 h-8" />}
      title={isRTL ? 'فواتير المبيعات' : 'Sales Invoices'}
      subtitle={isRTL ? 'عرض فواتير المبيعات وإنشاء فاتورة جديدة' : 'View sales invoices and create a new invoice'}
      addLabel={isRTL ? 'فاتورة جديدة' : 'New Invoice'}
      onAddClick={onAddClick}
      onClose={onClose}
      isRTL={isRTL}
      section="sales"
      compact
    />
  );
}
