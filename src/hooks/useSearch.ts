import { useState, useMemo, useCallback } from 'react';

interface UseSearchOptions<T> {
  data: T[];
  searchFields: (keyof T)[];
  initialSearchTerm?: string;
}

interface UseSearchResult<T> {
  searchTerm: string;
  setSearchTerm: (term: string) => void;
  filteredData: T[];
  clearSearch: () => void;
}

/**
 * Custom Hook للبحث والفلترة في البيانات
 * يبحث في حقول متعددة تلقائياً
 */
export function useSearch<T>({
  data,
  searchFields,
  initialSearchTerm = '',
}: UseSearchOptions<T>): UseSearchResult<T> {
  const [searchTerm, setSearchTerm] = useState(initialSearchTerm);

  const filteredData = useMemo(() => {
    const list = data ?? [];
    if (!searchTerm.trim()) {
      return list;
    }

    const term = searchTerm.toLowerCase();
    return list.filter((item) => {
      return searchFields.some((field) => {
        const value = item[field];
        if (value === null || value === undefined) {
          return false;
        }
        
        // التعامل مع القيم المختلفة (string, number, etc.)
        const stringValue = String(value).toLowerCase();
        return stringValue.includes(term);
      });
    });
  }, [data, searchFields, searchTerm]);

  const clearSearch = useCallback(() => {
    setSearchTerm('');
  }, []);

  return {
    searchTerm,
    setSearchTerm,
    filteredData,
    clearSearch,
  };
}
