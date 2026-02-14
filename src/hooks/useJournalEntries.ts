import { useState, useCallback, useMemo, useEffect } from 'react';
import type { JournalEntryHeader } from '../types/journalEntries';
import { JournalEntriesService } from '../services/journalEntriesService';
import { useApiQuery } from './useApiQuery';
import { usersApi } from '../lib/api';

export type FilterType = 'all' | 'posted' | 'unposted';

interface UseJournalEntriesOptions {
  language: 'ar' | 'en';
}

function getUserId(): string {
  const userStr = localStorage.getItem('user_id');
  if (userStr) return userStr;
  const name = localStorage.getItem('user_name');
  return name ?? 'Current User';
}

export function useJournalEntries({ language }: UseJournalEntriesOptions) {
  const service = useMemo(() => new JournalEntriesService({ language }), [language]);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState<FilterType>('all');

  const { data: entriesRaw, loading, refetch } = useApiQuery<JournalEntryHeader[]>({
    queryFn: () => service.loadAll(filterType),
    onError: (err) => setError(err.message),
  });

  useEffect(() => {
    refetch();
  }, [filterType]);

  const { data: usersRaw } = useApiQuery<{ userId: number; userName: string }[]>({
    queryFn: () => usersApi.getAll(),
  });

  const entries = entriesRaw ?? [];
  const users = usersRaw ?? [];
  const userMap = useMemo(() => {
    const map: Record<string, string> = {};
    users.forEach((u) => {
      map[u.userId.toString()] = u.userName;
    });
    return map;
  }, [users]);

  const filteredEntries = useMemo(() => {
    if (!searchTerm.trim()) return entries;
    const term = searchTerm.toLowerCase();
    return entries.filter(
      (e) =>
        e.entryId.toString().includes(searchTerm) ||
        (e.entryDate ?? '').includes(searchTerm) ||
        (userMap[e.userId ?? ''] ?? String(e.userId ?? '')).toLowerCase().includes(term)
    );
  }, [entries, searchTerm, userMap]);

  const handleDelete = useCallback(
    async (id: number) => {
      setError(null);
      try {
        await service.delete(id);
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'فشل في حذف القيد' : 'Failed to delete entry'));
      }
    },
    [service, refetch, language]
  );

  const handlePost = useCallback(
    async (id: number) => {
      setError(null);
      try {
        await service.post(id, getUserId());
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'فشل في ترحيل القيد' : 'Failed to post entry'));
      }
    },
    [service, refetch]
  );

  const handleReverse = useCallback(
    async (id: number) => {
      setError(null);
      try {
        await service.reverse(id, getUserId());
        await refetch();
      } catch (err: any) {
        setError(err?.message || (language === 'ar' ? 'فشل في عكس القيد' : 'Failed to reverse entry'));
      }
    },
    [service, refetch, language]
  );

  return {
    entries: filteredEntries,
    allEntries: entries,
    loading,
    error,
    setError,
    searchTerm,
    setSearchTerm,
    filterType,
    setFilterType,
    userMap,
    handleDelete,
    handlePost,
    handleReverse,
    refetch,
  };
}
