import { useState, useCallback, useMemo } from 'react';
import type { OpeningBalanceDto } from '../types/openingBalances';
import { OpeningBalancesService } from '../services/openingBalancesService';
import { useApiQuery } from './useApiQuery';

export type FilterType = 'all' | 'draft' | 'posted';

interface UseOpeningBalancesOptions {
  language: 'ar' | 'en';
}

export function useOpeningBalances({ language }: UseOpeningBalancesOptions) {
  const service = useMemo(() => new OpeningBalancesService({ language }), [language]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');

  const { data, loading, refetch } = useApiQuery<OpeningBalanceDto[]>({
    queryFn: () => service.loadAll(),
    onError: (err) => setError(err.message),
  });

  const balances = data ?? [];

  const filteredBalances = useMemo(() => {
    let list = balances;
    if (filterType === 'posted') list = list.filter((b) => b.isPosted === true);
    else if (filterType === 'draft') list = list.filter((b) => b.isPosted === false);

    if (!searchTerm.trim()) return list;
    const term = searchTerm.toLowerCase();
    return list.filter(
      (b) =>
        b.openingId.toString().includes(searchTerm) ||
        (b.periodName ?? '').toLowerCase().includes(term) ||
        (b.branchName ?? '').toLowerCase().includes(term) ||
        (b.openingDate ?? '').includes(searchTerm) ||
        (b.createdByName ?? '').toLowerCase().includes(term)
    );
  }, [balances, filterType, searchTerm]);

  const handleDelete = useCallback(
    async (id: number) => {
      setError(null);
      try {
        await service.delete(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'خطأ في حذف الرصيد' : 'Error deleting balance'));
      }
    },
    [service, refetch, language]
  );

  const handlePost = useCallback(
    async (id: number) => {
      setError(null);
      try {
        await service.post(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'خطأ في اعتماد الرصيد' : 'Error posting balance'));
      }
    },
    [service, refetch, language]
  );

  return {
    balances: filteredBalances,
    allBalances: balances,
    loading,
    error,
    setError,
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    handleDelete,
    handlePost,
    refetch,
  };
}
