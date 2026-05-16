import { useState, useEffect, useCallback } from 'react';

export const useMasterAutocomplete = (
  fetchApi,
  labelField = 'name',
  config,
  action
) => {
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [page, setPage] = useState(0);
  const [searchTerm, setSearchTerm] = useState('');
  const pageSize = 10;

  const fetchData = useCallback(
    async (currentPage, search = '', reset = false) => {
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
        // console.log('response~~~pagind', response);
        const newItems = response?.data || [];
        const eop = response?.eop;
        if (reset) {
          setOptions(newItems);
        } else {
          setOptions((prev) => [...prev, ...newItems]);
        }

        setHasMore(!eop);
      } catch (err) {
        console.error(err);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    },
    [loading, fetchApi, labelField, options.length]
  );

  useEffect(() => {
    if (! action) {
      // console.log("action", action);
      fetchData(0, '', true);
    }
  }, [action]);

  const handleSearch = useCallback(
    (value) => {
      setSearchTerm(value);
      setPage(0);
      setHasMore(true);
      fetchData(0, value, true);
    },
    [fetchData]
  );

  const loadMore = useCallback(() => {
    // console.log("loadMore");
    if (!loading && hasMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchData(nextPage, searchTerm, false);
    }
  }, [loading, hasMore, page, searchTerm, fetchData]);

  return { options, loading, hasMore, handleSearch, loadMore };
};
