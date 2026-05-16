import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
  useMemo,
} from 'react';
import {
  Autocomplete,
  TextField,
  CircularProgress,
  Box,
  Typography,
  Chip,
  Divider,
} from '@mui/material';
import { debounce } from '@mui/material/utils';

/**
 * DmPagingAutocomplete — MUI Autocomplete with server-side paging + infinite scroll.
 *
 * Props:
 *  fetchOptions   {Function}  (params: { search, page, pageSize }) => Promise<{ data: [], total: number }>
 *  pageSize       {number}    rows per page  (default: 20)
 *  label          {string}    TextField label
 *  placeholder    {string}    TextField placeholder
 *  value          any         controlled value
 *  onChange       {Function}  (event, value) => void
 *  multiple       {boolean}   allow multi-select
 *  getOptionLabel {Function}  (option) => string   (default: option.label ?? option)
 *  isOptionEqualToValue {Function}
 *  disabled       {boolean}
 *  required       {boolean}
 *  error          {boolean}
 *  helperText     {string}
 *  sx             {object}    MUI sx prop forwarded to Autocomplete
 *  textFieldProps {object}    extra props forwarded to TextField
 */
const DmPagingAutocomplete = ({
  fetchOptions,
  pageSize = 20,
  label = 'Search',
  placeholder = 'Type to search…',
  value,
  onChange,
  multiple = false,
  getOptionLabel = (opt) =>
    typeof opt === 'string' ? opt : opt?.label ?? String(opt),
  isOptionEqualToValue = (opt, val) => opt?.id === val?.id,
  disabled = false,
  required = false,
  error = false,
  helperText = '',
  sx = {},
  textFieldProps = {},
  textFieldSx = {},
  id,
}) => {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);

  // Refs to avoid stale closures in async callbacks
  const pageRef = useRef(0);
  const hasMoreRef = useRef(true);
  const loadingRef = useRef(false);
  const searchRef = useRef('');
  const sentinelRef = useRef(null);
  const listboxRef = useRef(null);
  const optionsLengthRef = useRef(0);
  useEffect(() => {
    if (!value) {
      setInputValue(''); // 👈 reset input text
    }
  }, [value]);
  useEffect(() => {
    if (!value) return;

    setOptions((prev) => {
      const exists = prev.some((opt) => isOptionEqualToValue(opt, value));
      return exists ? prev : [value, ...prev];
    });
  }, [value, isOptionEqualToValue]);

  // Keep optionsLengthRef in sync
  useEffect(() => {
    optionsLengthRef.current = options.length;
  }, [options.length]);
  // ─── Core fetch ────────────────────────────────────────────────────────────
  const loadOptions = useCallback(
    async ({ search, pg, reset = false }) => {
      if (!fetchOptions) return;
      if (loadingRef.current) return;
      if (!reset && !hasMoreRef.current) return;

      loadingRef.current = true;
      setLoading(true);

      try {
        const result = await fetchOptions({
          search,
          page: pg,
          pageSize,
        });

        const newData = result?.data ?? [];
        const total = result?.totalCount ?? 0;
        const eop = result?.eop;
        setOptions((prev) => {
          const next = reset ? newData : [...prev, ...newData];
          const endReached = next.length >= total || newData.length < pageSize;
          hasMoreRef.current = !endReached;
          setHasMore(!endReached);
          return next;
        });

        pageRef.current = pg;
        setPage(pg);
      } catch (err) {
        console.error('[DmPagingAutocomplete] fetchOptions error:', err);
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [fetchOptions, pageSize]
  );

  // ─── Debounced search reset ─────────────────────────────────────────────────
  const debouncedSearch = useMemo(
    () =>
      debounce((search) => {
        searchRef.current = search;
        hasMoreRef.current = true;
        setHasMore(true);
        setOptions([]);
        loadOptions({ search, pg: 0, reset: true });
      }, 400),
    [loadOptions]
  );

  // ─── Trigger search when inputValue changes ─────────────────────────────────
  useEffect(() => {
    if (open) {
      debouncedSearch(inputValue);
    }
    return () => debouncedSearch.clear();
  }, [inputValue, open, debouncedSearch]);

  // ─── Initial load when dropdown opens ──────────────────────────────────────
  useEffect(() => {
    if (open) {
      searchRef.current = inputValue;
      hasMoreRef.current = true;
      setHasMore(true);
      setOptions([]);
      loadOptions({ search: inputValue, pg: 0, reset: true });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // ─── IntersectionObserver on sentinel for infinite scroll ──────────────────
  useEffect(() => {
    if (!sentinelRef.current) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (
          entries[0].isIntersecting &&
          !loadingRef.current &&
          hasMoreRef.current
        ) {
          const nextPage = pageRef.current + 1;
          loadOptions({
            search: searchRef.current,
            pg: nextPage,
          });
        }
      },
      {
        root: listboxRef.current,
        threshold: 0.1,
      }
    );

    observer.observe(sentinelRef.current);
    return () => observer.disconnect();
  }, [loadOptions, options]); // re-bind when options list re-renders

  // ─── Custom ListboxComponent to capture the scrollable container ref ───────
  const ListboxComponent = useMemo(
    () =>
      React.forwardRef(function ListboxComponent(props, ref) {
        const { children, ...rest } = props;
        // Read current values from refs — no stale closure, no remount
        const isLoading = loadingRef.current;
        const isEnd = !hasMoreRef.current && optionsLengthRef.current > 0;

        return (
          <ul
            {...rest}
            ref={(node) => {
              listboxRef.current = node;
              if (typeof ref === 'function') ref(node);
              else if (ref) ref.current = node;
            }}
          >
            {children}
            <li
              ref={sentinelRef}
              style={{ padding: 0, listStyle: 'none' }}
              aria-hidden="true"
            >
              {isLoading && (
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    py: 1.5,
                    gap: 1,
                  }}
                >
                  <CircularProgress size={16} />
                  <Typography variant="caption" color="text.secondary">
                    Loading more…
                  </Typography>
                </Box>
              )}
              {isEnd && (
                <Box sx={{ textAlign: 'center', py: 1 }}>
                  <Typography variant="caption" color="text.disabled">
                    — End of results —
                  </Typography>
                </Box>
              )}
            </li>
          </ul>
        );
      }),
    [] // ← empty deps: component never remounts, scroll position is preserved
  );

  // ─── Render ─────────────────────────────────────────────────────────────────
  return (
    <Autocomplete
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      multiple={multiple}
      value={value}
      onChange={onChange}
      inputValue={inputValue}
      onInputChange={(_, newVal, reason) => {
        if (reason !== 'reset' || newVal) {
          setInputValue(newVal);
        }
      }}
      options={options}
      getOptionLabel={getOptionLabel}
      isOptionEqualToValue={isOptionEqualToValue}
      filterOptions={(x) => x} // disable client-side filtering — server handles it
      loading={loading && options.length === 0} // spinner in the input only on first load
      disabled={disabled}
      ListboxComponent={ListboxComponent}
      renderTags={(tagValue, getTagProps) =>
        tagValue.map((option, index) => (
          <Chip
            label={getOptionLabel(option)}
            size="small"
            {...getTagProps({ index })}
            key={index}
          />
        ))
      }
      size="small"
      renderInput={(params) => (
        <TextField
          {...params}
          {...textFieldProps}
          label={label}
          placeholder={placeholder}
          required={required}
          error={error}
          helperText={helperText}
          sx={textFieldSx}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading && options.length === 0 ? (
                  <CircularProgress color="inherit" size={18} />
                ) : null}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      sx={{ width: '100%', ...sx }}
      noOptionsText={loading ? 'Loading…' : 'No results found'}
      renderOption={(props, option) => (
        <React.Fragment key={props[id]}>
          <li {...props}>{getOptionLabel(option)}</li>
          <Divider component="li" />
        </React.Fragment>
      )}
    />
  );
};

export default DmPagingAutocomplete;

// ─────────────────────────────────────────────────────────────────────────────
// USAGE EXAMPLES (remove or move to a separate file)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Example 1 — Simple fetch wrapper (replace URL with your API)
 *
 * const fetchUsers = async ({ search, page, pageSize }) => {
 *   const res = await fetch(
 *     `/api/users?q=${encodeURIComponent(search)}&page=${page}&pageSize=${pageSize}`
 *   );
 *   const json = await res.json();
 *   // expects { data: [...], total: number }
 *   return json;
 * };
 *
 * <DmPagingAutocomplete
 *   fetchOptions={fetchUsers}
 *   label="User"
 *   getOptionLabel={(opt) => opt.name}
 *   isOptionEqualToValue={(opt, val) => opt.id === val.id}
 *   value={selectedUser}
 *   onChange={(_, val) => setSelectedUser(val)}
 * />
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Example 2 — Axios + different API on same page
 *
 * const fetchCountries = async ({ search, page, pageSize }) => {
 *   const { data } = await axios.get("/api/countries", {
 *     params: { search, page, pageSize },
 *   });
 *   return data; // { data: [], total: number }
 * };
 *
 * const fetchCities = async ({ search, page, pageSize }) => {
 *   const { data } = await axios.get("/api/cities", {
 *     params: { search, page, pageSize },
 *   });
 *   return data;
 * };
 *
 * // Two independent instances on the same page — each has its own state:
 * <DmPagingAutocomplete fetchOptions={fetchCountries} label="Country" ... />
 * <DmPagingAutocomplete fetchOptions={fetchCities}    label="City"    ... />
 */
