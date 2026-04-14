import { ManagementLayout } from '../ui';
import { InvoicesList } from '../InvoicesList';
import { SalesInvoicesHeader } from './SalesInvoicesHeader';

interface SalesInvoicesManagementProps {
  language: 'ar' | 'en';
  isDarkMode: boolean;
  onClose?: () => void;
  onNewInvoice: () => void;
  onViewInvoice: (invoiceId: number) => void;
}

export function SalesInvoicesManagement({
  language,
  isDarkMode,
  onClose,
  onNewInvoice,
  onViewInvoice,
}: SalesInvoicesManagementProps) {
  const isRTL = language === 'ar';

  return (
    <ManagementLayout
      header={<SalesInvoicesHeader language={language} onAddClick={onNewInvoice} onClose={onClose} />}
      searchValue=""
      onSearchChange={() => {}}
      searchPlaceholder=""
      isRTL={isRTL}
      onClose={onClose}
      hideSearch
    >
      <InvoicesList language={language} isDarkMode={isDarkMode} type="sale" onViewSaleInvoice={onViewInvoice} />
    </ManagementLayout>
  );
}
