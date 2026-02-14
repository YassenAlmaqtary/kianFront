import { useState, useCallback, useMemo } from 'react';
import type { PaymentVoucher } from '../types/paymentVouchers';
import { PaymentVouchersService } from '../services/paymentVouchersService';
import { useApiQuery } from './useApiQuery';

export type FilterType = 'all' | 'draft' | 'posted';

interface UsePaymentVouchersOptions {
  language: 'ar' | 'en';
}

export function usePaymentVouchers({ language }: UsePaymentVouchersOptions) {
  const service = useMemo(() => new PaymentVouchersService({ language }), [language]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');

  const { data, loading, refetch } = useApiQuery<PaymentVoucher[]>({
    queryFn: () => service.loadAll(),
    onError: (err) => setError(err.message),
  });

  const vouchers = data ?? [];

  const filteredVouchers = useMemo(() => {
    let list = vouchers;
    if (filterType === 'posted') list = list.filter((v) => v.isApproved === true);
    else if (filterType === 'draft') list = list.filter((v) => v.isApproved === false);
    if (!searchTerm.trim()) return list;
    const term = searchTerm.toLowerCase();
    return list.filter(
      (v) =>
        (v.voucherNumber ?? '').toLowerCase().includes(term) ||
        (v.voucherDate ?? '').includes(searchTerm) ||
        (v.description ?? '').toLowerCase().includes(term) ||
        (v.preparedByName ?? '').toLowerCase().includes(term) ||
        (v.beneficiaryName ?? '').toLowerCase().includes(term)
    );
  }, [vouchers, filterType, searchTerm]);

  const handleDelete = useCallback(
    async (id: number) => {
      setError(null);
      try {
        await service.delete(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'فشل في حذف السند' : 'Failed to delete voucher'));
      }
    },
    [service, refetch, language]
  );

  const handlePost = useCallback(
    async (id: number) => {
      setError(null);
      try {
        await service.approve(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'فشل في ترحيل السند' : 'Failed to post voucher'));
      }
    },
    [service, refetch, language]
  );

  return {
    vouchers: filteredVouchers,
    allVouchers: vouchers,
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
