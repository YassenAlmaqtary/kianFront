import { useState, useCallback, useMemo } from 'react';
import type { IssuedCheck } from '../types/issuedChecks';
import { IssuedChecksService } from '../services/issuedChecksService';
import { useApiQuery } from './useApiQuery';

interface UseIssuedChecksOptions {
  language: 'ar' | 'en';
}

export function useIssuedChecks({ language }: UseIssuedChecksOptions) {
  const service = useMemo(() => new IssuedChecksService({ language }), [language]);
  const [deleting, setDeleting] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterStatus, setFilterStatus] = useState<number | null>(null);

  const { data, loading, refetch } = useApiQuery<IssuedCheck[]>({
    queryFn: () => service.loadAll(),
    onError: (err) => setError(err.message),
  });

  const checks = data ?? [];

  const filteredChecks = useMemo(() => {
    return checks.filter((check) => {
      const matchesSearch =
        check.checkNumber?.toString().includes(searchTerm) ||
        (check.payeeName ?? '').toLowerCase().includes(searchTerm.toLowerCase());
      const matchesStatus = filterStatus === null || check.status === filterStatus;
      return matchesSearch && matchesStatus;
    });
  }, [checks, searchTerm, filterStatus]);

  const stats = useMemo(
    () => ({
      total: checks.length,
      issued: checks.filter((c) => c.status === 1).length,
      paid: checks.filter((c) => c.status === 2).length,
      cancelled: checks.filter((c) => c.status === 3).length,
      totalAmount: checks.reduce((sum, c) => sum + (c.amount ?? 0), 0),
      issuedAmount: checks.filter((c) => c.status === 1).reduce((sum, c) => sum + (c.amount ?? 0), 0),
    }),
    [checks]
  );

  const handleDelete = useCallback(
    async (id: number) => {
      setDeleting(id);
      setError(null);
      try {
        await service.delete(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'خطأ في الحذف' : 'Error deleting'));
      } finally {
        setDeleting(null);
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
        setError(err?.message || (language === 'ar' ? 'خطأ في الترحيل' : 'Error posting'));
      }
    },
    [service, refetch, language]
  );

  const handlePay = useCallback(
    async (id: number, paymentDate: string, clearingDate: string | null) => {
      setError(null);
      try {
        await service.pay(id, paymentDate, clearingDate);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'خطأ في السداد' : 'Error recording payment'));
      }
    },
    [service, refetch, language]
  );

  const handleCancel = useCallback(
    async (id: number, reason: string) => {
      setError(null);
      try {
        await service.cancel(id, reason);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'خطأ في الإلغاء' : 'Error cancelling'));
      }
    },
    [service, refetch, language]
  );

  const handleApprove = useCallback(
    async (id: number) => {
      setError(null);
      try {
        await service.approve(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'خطأ في الاعتماد' : 'Error approving'));
      }
    },
    [service, refetch, language]
  );

  return {
    checks: filteredChecks,
    allChecks: checks,
    loading,
    deleting,
    error,
    setError,
    searchTerm,
    setSearchTerm,
    filterStatus,
    setFilterStatus,
    stats,
    getStatusLabel: service.getStatusLabel.bind(service),
    getStatusColor: service.getStatusColor.bind(service),
    getApprovalLabel: service.getApprovalLabel.bind(service),
    handleDelete,
    handlePost,
    handlePay,
    handleCancel,
    handleApprove,
    refetch,
  };
}
