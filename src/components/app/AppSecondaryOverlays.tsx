import { type ReactNode } from 'react';
import { AIAssistant } from '../AIAssistant';
import { RolesAndPermissions } from '../RolesAndPermissions';
import { PermissionsTypesManagement } from '../PermissionsTypesManagement';
import { ScreensManagement } from '../ScreensManagement';
import { ReverseEntryManagement } from '../ReverseEntryManagement';
import { PaymentMethodsManagement } from '../PaymentMethodsManagement';
import { POSTypeSelectorModal } from '../ui/POSTypeSelectorModal';
import { LogoutConfirmModal } from '../ui/LogoutConfirmModal';
import { PaymentVouchersManagement } from '../PaymentVouchersManagement';
import { ReceiptVouchersManagement } from '../ReceiptVouchersManagement';
import { OpeningBalancesManagement } from '../OpeningBalancesManagement';
import BanksManagement from '../BanksManagement';
import BankAccountsManagement from '../BankAccountsManagement';
import CheckBooksManagement from '../CheckBooksManagement';
import IssuedChecksManagement from '../IssuedChecksManagement';
import { FullScreenReportOverlay } from '../ui/FullScreenReportOverlay';

interface AppSecondaryOverlaysProps {
  language: 'en' | 'ar';
  isDarkMode: boolean;
  showFullScreenPOS: boolean;
  showRolesAndPermissions: boolean;
  setShowRolesAndPermissions: (value: boolean) => void;
  permissionsPlaceholderType: 'permission-types' | 'screens' | null;
  setPermissionsPlaceholderType: (value: 'permission-types' | 'screens' | null) => void;
  showReverseEntryManagement: boolean;
  setShowReverseEntryManagement: (value: boolean) => void;
  showPaymentMethods: boolean;
  setShowPaymentMethods: (value: boolean) => void;
  showSuperAdmin: boolean;
  superAdminContent: ReactNode;
  showPOSTypeSelector: boolean;
  setShowPOSTypeSelector: (value: boolean) => void;
  setShowFullScreenPOS: (value: boolean) => void;
  showLogoutConfirm: boolean;
  setShowLogoutConfirm: (value: boolean) => void;
  signOut: () => void;
  showPaymentVouchersManagement: boolean;
  setShowPaymentVouchersManagement: (value: boolean) => void;
  showReceiptVouchersManagement: boolean;
  setShowReceiptVouchersManagement: (value: boolean) => void;
  showOpeningBalancesManagement: boolean;
  setShowOpeningBalancesManagement: (value: boolean) => void;
  showGeneralLedgerReport: boolean;
  setShowGeneralLedgerReport: (value: boolean) => void;
  generalLedgerContent: ReactNode;
  showTrialBalanceReport: boolean;
  setShowTrialBalanceReport: (value: boolean) => void;
  trialBalanceContent: ReactNode;
  showBanksManagement: boolean;
  setShowBanksManagement: (value: boolean) => void;
  showBankAccountsManagement: boolean;
  setShowBankAccountsManagement: (value: boolean) => void;
  showCheckBooksManagement: boolean;
  setShowCheckBooksManagement: (value: boolean) => void;
  showIssuedChecksManagement: boolean;
  setShowIssuedChecksManagement: (value: boolean) => void;
}

export function AppSecondaryOverlays({
  language,
  isDarkMode,
  showFullScreenPOS,
  showRolesAndPermissions,
  setShowRolesAndPermissions,
  permissionsPlaceholderType,
  setPermissionsPlaceholderType,
  showReverseEntryManagement,
  setShowReverseEntryManagement,
  showPaymentMethods,
  setShowPaymentMethods,
  showSuperAdmin,
  superAdminContent,
  showPOSTypeSelector,
  setShowPOSTypeSelector,
  setShowFullScreenPOS,
  showLogoutConfirm,
  setShowLogoutConfirm,
  signOut,
  showPaymentVouchersManagement,
  setShowPaymentVouchersManagement,
  showReceiptVouchersManagement,
  setShowReceiptVouchersManagement,
  showOpeningBalancesManagement,
  setShowOpeningBalancesManagement,
  showGeneralLedgerReport,
  setShowGeneralLedgerReport,
  generalLedgerContent,
  showTrialBalanceReport,
  setShowTrialBalanceReport,
  trialBalanceContent,
  showBanksManagement,
  setShowBanksManagement,
  showBankAccountsManagement,
  setShowBankAccountsManagement,
  showCheckBooksManagement,
  setShowCheckBooksManagement,
  showIssuedChecksManagement,
  setShowIssuedChecksManagement,
}: AppSecondaryOverlaysProps) {
  return (
    <>
      {showRolesAndPermissions && (
        <RolesAndPermissions
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowRolesAndPermissions(false)}
        />
      )}

      {permissionsPlaceholderType === 'permission-types' && (
        <PermissionsTypesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setPermissionsPlaceholderType(null)}
        />
      )}

      {permissionsPlaceholderType === 'screens' && (
        <ScreensManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setPermissionsPlaceholderType(null)}
        />
      )}

      {showReverseEntryManagement && (
        <ReverseEntryManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowReverseEntryManagement(false)}
        />
      )}

      {showPaymentMethods && (
        <PaymentMethodsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowPaymentMethods(false)}
        />
      )}

      {!showFullScreenPOS && <AIAssistant />}

      {showSuperAdmin && superAdminContent}

      {showPOSTypeSelector && (
        <POSTypeSelectorModal
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowPOSTypeSelector(false)}
          onSelectSupermarket={() => {
            setShowPOSTypeSelector(false);
            setShowFullScreenPOS(true);
          }}
        />
      )}

      {showLogoutConfirm && (
        <LogoutConfirmModal
          language={language}
          isDarkMode={isDarkMode}
          onCancel={() => setShowLogoutConfirm(false)}
          onConfirm={() => {
            setShowLogoutConfirm(false);
            signOut();
          }}
        />
      )}

      {showPaymentVouchersManagement && (
        <PaymentVouchersManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowPaymentVouchersManagement(false)}
        />
      )}

      {showReceiptVouchersManagement && (
        <ReceiptVouchersManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowReceiptVouchersManagement(false)}
        />
      )}

      {showOpeningBalancesManagement && (
        <OpeningBalancesManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowOpeningBalancesManagement(false)}
        />
      )}

      {showGeneralLedgerReport && (
        <FullScreenReportOverlay onClose={() => setShowGeneralLedgerReport(false)}>
          {generalLedgerContent}
        </FullScreenReportOverlay>
      )}

      {showTrialBalanceReport && (
        <FullScreenReportOverlay onClose={() => setShowTrialBalanceReport(false)}>
          {trialBalanceContent}
        </FullScreenReportOverlay>
      )}

      {showBanksManagement && (
        <BanksManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowBanksManagement(false)}
        />
      )}

      {showBankAccountsManagement && (
        <BankAccountsManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowBankAccountsManagement(false)}
        />
      )}

      {showCheckBooksManagement && (
        <CheckBooksManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowCheckBooksManagement(false)}
        />
      )}

      {showIssuedChecksManagement && (
        <IssuedChecksManagement
          language={language}
          isDarkMode={isDarkMode}
          onClose={() => setShowIssuedChecksManagement(false)}
        />
      )}
    </>
  );
}
