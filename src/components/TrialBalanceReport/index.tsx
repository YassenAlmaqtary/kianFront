import React from 'react';
import { useTrialBalanceReport } from '../../hooks/useTrialBalanceReport';
import { TrialBalanceReportHeader } from './TrialBalanceReportHeader';
import { TrialBalanceReportFilters } from './TrialBalanceReportFilters';
import { TrialBalanceReportTable } from './TrialBalanceReportTable';
import { managementErrorContent } from '../ui';

interface TrialBalanceReportProps {
  language: 'ar' | 'en';
}

export default function TrialBalanceReport({ language }: TrialBalanceReportProps) {
  const isRTL = language === 'ar';
  const {
    loading,
    error,
    fromDate,
    setFromDate,
    toDate,
    setToDate,
    selectedBranch,
    setSelectedBranch,
    hideZero,
    setHideZero,
    movementOnly,
    setMovementOnly,
    branches,
    data,
    totals,
    handleSearch,
  } = useTrialBalanceReport({ language });
  const errorContent = managementErrorContent(error, isRTL);

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-slate-900 p-4 md:p-8 font-sans" dir={isRTL ? 'rtl' : 'ltr'}>
      <div className="max-w-7xl mx-auto space-y-6">
        <TrialBalanceReportHeader language={language} />
        {errorContent && <div className="mb-4">{errorContent}</div>}
        <TrialBalanceReportFilters
          language={language}
          fromDate={fromDate}
          onFromDateChange={setFromDate}
          toDate={toDate}
          onToDateChange={setToDate}
          selectedBranch={selectedBranch}
          onSelectedBranchChange={setSelectedBranch}
          hideZero={hideZero}
          onHideZeroChange={setHideZero}
          movementOnly={movementOnly}
          onMovementOnlyChange={setMovementOnly}
          branches={branches}
          loading={loading}
          onSearch={handleSearch}
        />
        <TrialBalanceReportTable language={language} data={data} totals={totals} />
      </div>
    </div>
  );
}
