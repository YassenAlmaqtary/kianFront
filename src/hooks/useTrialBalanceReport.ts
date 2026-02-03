import { useState, useCallback, useMemo } from 'react';
import type { TrialBalanceDto } from '../types/trialBalanceReport';
import { TrialBalanceReportService } from '../services/trialBalanceReportService';
import { useApiQuery } from './useApiQuery';

interface UseTrialBalanceReportOptions {
  language: 'ar' | 'en';
}

export function useTrialBalanceReport({ language }: UseTrialBalanceReportOptions) {
  const service = useMemo(() => new TrialBalanceReportService(), []);
  const [loading, setLoading] = useState(false);
  const [fromDate, setFromDate] = useState(new Date().toISOString().split('T')[0]);
  const [toDate, setToDate] = useState(new Date().toISOString().split('T')[0]);
  const [selectedBranch, setSelectedBranch] = useState<number | null>(null);
  const [hideZero, setHideZero] = useState(true);
  const [movementOnly, setMovementOnly] = useState(false);
  const [data, setData] = useState<TrialBalanceDto[]>([]);
  const [error, setError] = useState<string | null>(null);

  const { data: branchesRaw } = useApiQuery<import('../types/branches').Branch[]>({
    queryFn: () => service.loadBranches(),
  });
  const branches = branchesRaw ?? [];

  const handleSearch = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await service.getTrialBalance({
        fromDate,
        toDate,
        branchId: selectedBranch ?? undefined,
      });
      setData(result ?? []);
    } catch (err: any) {
      setError(err?.message || (language === 'ar' ? 'خطأ في جلب البيانات' : 'Error fetching data'));
    } finally {
      setLoading(false);
    }
  }, [service, fromDate, toDate, selectedBranch, language]);

  const filteredData = useMemo(() => {
    return data.filter((row) => {
      const hasMovement = (row.totalDebit || 0) !== 0 || (row.totalCredit || 0) !== 0;
      const isZero = (row.netBalance || 0) === 0 && !hasMovement;
      if (hideZero && isZero) return false;
      if (movementOnly && !hasMovement) return false;
      return true;
    });
  }, [data, hideZero, movementOnly]);

  const totals = useMemo(
    () =>
      filteredData.reduce(
        (acc, curr) => ({
          opening: acc.opening + (curr.openingBalance || 0),
          debit: acc.debit + (curr.totalDebit || 0),
          credit: acc.credit + (curr.totalCredit || 0),
          balance: acc.balance + (curr.netBalance || 0),
        }),
        { opening: 0, debit: 0, credit: 0, balance: 0 }
      ),
    [filteredData]
  );

  return {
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
    data: filteredData,
    totals,
    handleSearch,
  };
}
