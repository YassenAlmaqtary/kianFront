import React from 'react';
import { useGeneralLedgerReport } from '../../hooks/useGeneralLedgerReport';
import { GeneralLedgerReportHeader } from './GeneralLedgerReportHeader';
import { GeneralLedgerReportFilters } from './GeneralLedgerReportFilters';
import { GeneralLedgerReportTable } from './GeneralLedgerReportTable';
import { managementErrorContent } from '../ui';

interface GeneralLedgerReportProps {
  language: 'ar' | 'en';
}

export default function GeneralLedgerReport({ language }: GeneralLedgerReportProps) {
  const isRTL = language === 'ar';
  const {
    loading,
    error,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    selectedAccount,
    setSelectedAccount,
    selectedBranch,
    setSelectedBranch,
    selectedCostCenter,
    setSelectedCostCenter,
    accounts,
    branches,
    costCenters,
    openingBalance,
    reportData,
    processedData,
    periodTotals,
    finalBalance,
    handleSearch,
  } = useGeneralLedgerReport({ language });

  const errorContent = managementErrorContent(error, isRTL);

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8 font-sans" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto space-y-6">
        <GeneralLedgerReportHeader language={language} />
        {errorContent && <div className="mb-4">{errorContent}</div>}
        <GeneralLedgerReportFilters
          language={language}
          fromDate={fromDate}
          onFromDateChange={setFromDate}
          toDate={toDate}
          onToDateChange={setToDate}
          selectedAccount={selectedAccount}
          onSelectedAccountChange={setSelectedAccount}
          selectedBranch={selectedBranch}
          onSelectedBranchChange={setSelectedBranch}
          selectedCostCenter={selectedCostCenter}
          onSelectedCostCenterChange={setSelectedCostCenter}
          accounts={accounts}
          branches={branches}
          costCenters={costCenters}
          loading={loading}
          onSearch={handleSearch}
        />
        <GeneralLedgerReportTable
          language={language}
          fromDate={fromDate}
          openingBalance={openingBalance}
          reportData={reportData}
          processedData={processedData}
          periodTotals={periodTotals}
          finalBalance={finalBalance}
        />
      </div>
    </div>
  );
}
