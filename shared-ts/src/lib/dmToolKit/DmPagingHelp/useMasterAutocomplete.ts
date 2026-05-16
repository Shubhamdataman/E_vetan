import { useState, useEffect, useCallback } from 'react';

interface ApiResponse<T> {
  data: T[];
  eop: boolean; // end of page
}

interface UseMasterAutocompleteResult<T> {
  options: T[];
  loading: boolean;
  hasMore: boolean;
  handleSearch: (value: string) => void;
  loadMore: () => void;
}

export function useMasterAutocomplete<T extends Record<string, any>>(
  fetchApi: (payload: any, config?: any) => Promise<ApiResponse<T>>,
  labelField: keyof T = 'name' as keyof T,
  config?: any,
  action?: boolean
): UseMasterAutocompleteResult<T> {
  // ✅ remove trivial type annotations
  const [options, setOptions] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');

  const pageSize = 10;

  const fetchData = useCallback(
    async (currentPage: number, search = '', reset = false) => {
      if (loading) return;

      setLoading(true);

      const payload = {
        filters: search
          ? [
              {
                field: labelField,
                operator: 'beginsWith',
                value: search,
                dataType: 'string',
              },
            ]
          : [],
        sort: [{ field: labelField, order: 'asc' }],
        page: currentPage,
        size: pageSize,
      };

      try {
        const response = await fetchApi(payload, config);
        const newItems = response?.data ?? [];

        setOptions((prev) =>
          reset ? newItems : [...prev, ...newItems]
        );

        setHasMore(!response?.eop);
      } catch (err) {
        console.error(err);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    },
    [loading, fetchApi, labelField, config]
  );

  useEffect(() => {
    if (!action) {
      fetchData(0, '', true);
    }
  }, [action, fetchData]);

  const handleSearch = useCallback(
    (value: string) => {
      setSearchTerm(value);
      setPage(0);
      setHasMore(true);
      fetchData(0, value, true);
    },
    [fetchData]
  );

  const loadMore = useCallback(() => {
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchData(nextPage, searchTerm, false);
    }
  }, [loading, hasMore, page, searchTerm, fetchData]);

  return {
    options,
    loading,
    hasMore,
    handleSearch,
    loadMore,
  };
}
