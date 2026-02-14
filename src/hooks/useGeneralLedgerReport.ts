import { useState, useCallback, useMemo } from 'react';
import type { GeneralLedgerReportLookups } from '../services/generalLedgerReportService';
import { GeneralLedgerReportService } from '../services/generalLedgerReportService';
import { useApiQuery } from './useApiQuery';
import type { GeneralLedger } from '../lib/api';

interface UseGeneralLedgerReportOptions {
  language: 'ar' | 'en';
}

export function useGeneralLedgerReport({ language }: UseGeneralLedgerReportOptions) {
  const service = useMemo(() => new GeneralLedgerReportService(), []);
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(new Date().toISOString().split('T')[0]);
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedAccount, setSelectedAccount] = useState<number | null>(null);
  const [selectedBranch, setSelectedBranch] = useState<number | null>(null);
  const [selectedCostCenter, setSelectedCostCenter] = useState<number | null>(null);
  const [openingBalance, setOpeningBalance] = useState(0);
  const [reportData, setReportData] = useState<GeneralLedger[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { data: lookups, loading: lookupsLoading } = useApiQuery<GeneralLedgerReportLookups>({
    queryFn: () => service.loadLookups(),
  });

  const accounts = lookups?.accounts ?? [];
  const branches = lookups?.branches ?? [];
  const costCenters = lookups?.costCenters ?? [];

  const handleSearch = useCallback(async () => {
    if (!selectedAccount) {
      setError(language === 'ar' ? 'الرجاء اختيار حساب' : 'Please select an account');
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await service.getLedger({
        accId: selectedAccount,
        fromDate,
        toDate,
        branchId: selectedBranch ?? undefined,
        costCenterId: selectedCostCenter ?? undefined,
      });
      setOpeningBalance(result.openingBalance);
      setReportData(result.transactions ?? []);
    } catch (err: any) {
      setError(err?.message || (language === 'ar' ? 'خطأ في جلب البيانات' : 'Error fetching data'));
    } finally {
      setLoading(false);
    }
  }, [service, selectedAccount, fromDate, toDate, selectedBranch, selectedCostCenter, language]);

  let currentRunningBalance = openingBalance;
  const processedData = reportData.map((row) => {
    currentRunningBalance += (row.debit || 0) - (row.credit || 0);
    return { ...row, runningBalance: currentRunningBalance };
  });

  const periodTotals = processedData.reduce(
    (acc, curr) => ({
      debit: acc.debit + (curr.debit || 0),
      credit: acc.credit + (curr.credit || 0),
    }),
    { debit: 0, credit: 0 }
  );
  const netPeriodBalance = periodTotals.debit - periodTotals.credit;
  const finalBalance = openingBalance + netPeriodBalance;

  return {
    loading: loading || lookupsLoading,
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
  };
}
