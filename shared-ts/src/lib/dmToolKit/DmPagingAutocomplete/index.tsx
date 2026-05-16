import React, {
  useState,
  useCallback,
  useRef,
  useEffect,
  useMemo,
} from 'react';
import {
  Autocomplete,
  AutocompleteChangeReason,
  AutocompleteChangeDetails,
  TextField,
  CircularProgress,
  Box,
  Typography,
  Chip,
  Divider,
} from '@mui/material';
import { SxProps, Theme } from '@mui/material/styles';
import { debounce } from '@mui/material/utils';

// ─── Types ────────────────────────────────────────────────────────────────────

export interface FetchOptionsParams {
  search: string;
  page: number;
  pageSize: number;
}

export interface FetchOptionsResult<T> {
  data: T[];
  totalCount: number;
  eop?: boolean;
}

export interface DmPagingAutocompleteProps<T> {
  /**
   * Server-side fetch function.
   * Receives `{ search, page, pageSize }` and must return `{ data, totalCount }`.
   */
  fetchOptions: (params: FetchOptionsParams) => Promise<FetchOptionsResult<T>>;
  /** Rows fetched per page (default: 20) */
  pageSize?: number;
  /** TextField label */
  label?: string;
  /** TextField placeholder */
  placeholder?: string;
  /** Controlled value */
  value: T | T[] | null;
  /** Change handler — signature mirrors MUI Autocomplete's onChange */
  onChange: (
    event: React.SyntheticEvent,
    value: T | T[] | null,
    reason: AutocompleteChangeReason,
    details?: AutocompleteChangeDetails<T>
  ) => void;
  /** Allow multi-select (default: false) */
  multiple?: boolean;
  /** Derive the display string from an option */
  getOptionLabel?: (option: T) => string;
  /** Determine equality between option and value */
  isOptionEqualToValue?: (option: T, value: T) => boolean;
  disabled?: boolean;
  required?: boolean;
  error?: boolean;
  helperText?: string;
  /** MUI sx prop forwarded to Autocomplete */
  sx?: SxProps<Theme>;
  /** Extra props forwarded to the inner TextField */
  textFieldProps?: Record<string, unknown>;
  /** MUI sx prop forwarded to the inner TextField */
  textFieldSx?: SxProps<Theme>;
  /** HTML id attribute for the Autocomplete */
  id?: string;
}

// ─── Component ────────────────────────────────────────────────────────────────

/**
 * DmPagingAutocomplete — MUI Autocomplete with server-side paging + infinite scroll.
 */
function DmPagingAutocomplete<T>({
  fetchOptions,
  pageSize = 20,
  label = 'Search',
  placeholder = 'Type to search…',
  value,
  onChange,
  multiple = false,
  getOptionLabel = (opt: T) =>
    typeof opt === 'string' ? opt : (opt as Record<string, unknown>)?.label as string ?? String(opt),
  isOptionEqualToValue = (opt: T, val: T) =>
    (opt as Record<string, unknown>)?.id === (val as Record<string, unknown>)?.id,
  disabled = false,
  required = false,
  error = false,
  helperText = '',
  sx = {},
  textFieldProps = {},
  textFieldSx = {},
  id,
}: DmPagingAutocompleteProps<T>): React.ReactElement {
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [options, setOptions] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);
  const [, setPage] = useState(0);
  const [, setHasMore] = useState(true);

  // Refs to avoid stale closures in async callbacks
  const pageRef = useRef(0);
  const hasMoreRef = useRef(true);
  const loadingRef = useRef(false);
  const searchRef = useRef('');
  const sentinelRef = useRef<HTMLLIElement>(null);
  const listboxRef = useRef<HTMLUListElement | null>(null);
  const optionsLengthRef = useRef(0);

  useEffect(() => {
    if (!value) return;

    setOptions((prev) => {
      const singleVal = Array.isArray(value) ? null : value;
      if (!singleVal) return prev;
      const exists = prev.some((opt) => isOptionEqualToValue(opt, singleVal));
      return exists ? prev : [singleVal, ...prev];
    });
  }, [value, isOptionEqualToValue]);

  // Keep optionsLengthRef in sync
  useEffect(() => {
    optionsLengthRef.current = options.length;
  }, [options.length]);

  // ─── Core fetch ──────────────────────────────────────────────────────────────
  const loadOptions = useCallback(
    async ({
      search,
      pg,
      reset = false,
    }: {
      search: string;
      pg: number;
      reset?: boolean;
    }) => {
      if (!fetchOptions) return;
      if (loadingRef.current) return;
      if (!reset && !hasMoreRef.current) return;

      loadingRef.current = true;
      setLoading(true);

      try {
        const result = await fetchOptions({ search, page: pg, pageSize });

        const newData: T[] = result?.data ?? [];
        const total: number = result?.totalCount ?? 0;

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

  // ─── Debounced search reset ───────────────────────────────────────────────────
  const debouncedSearch = useMemo(
    () =>
      debounce((search: string) => {
        searchRef.current = search;
        hasMoreRef.current = true;
        setHasMore(true);
        setOptions([]);
        loadOptions({ search, pg: 0, reset: true });
      }, 400),
    [loadOptions]
  );

  // ─── Trigger search when inputValue changes ───────────────────────────────────
  useEffect(() => {
    if (open) {
      debouncedSearch(inputValue);
    }
    return () => debouncedSearch.clear();
  }, [inputValue, open, debouncedSearch]);

  // ─── Initial load when dropdown opens ────────────────────────────────────────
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

  // ─── IntersectionObserver on sentinel for infinite scroll ────────────────────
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
          loadOptions({ search: searchRef.current, pg: nextPage });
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

  // ─── Custom ListboxComponent ──────────────────────────────────────────────────
  const ListboxComponent = useMemo(
    () =>
      React.forwardRef<HTMLUListElement, React.HTMLAttributes<HTMLElement>>(
        function ListboxComponent(props, ref) {
          const { children, ...rest } = props;
          const isLoading = loadingRef.current;
          const isEnd = !hasMoreRef.current && optionsLengthRef.current > 0;

          return (
            <ul
              {...rest}
              ref={(node: HTMLUListElement | null) => {
                listboxRef.current = node;
                if (typeof ref === 'function') ref(node!);
                else if (ref) (ref as React.MutableRefObject<HTMLUListElement | null>).current = node;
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
        }
      ),
    [] // ← empty deps: component never remounts, scroll position is preserved
  );

  // ─── Render ───────────────────────────────────────────────────────────────────
  return (
    <Autocomplete<T, boolean, false, false>
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      multiple={multiple}
      value={value}
      onChange={onChange as Parameters<typeof Autocomplete>[0]['onChange']}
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
        <React.Fragment key={(props as unknown as Record<string, unknown>)[id ?? 'key'] as string}>
          <li {...props}>{getOptionLabel(option)}</li>
          <Divider component="li" />
        </React.Fragment>
      )}
    />
  );
}

export default DmPagingAutocomplete;

// ─────────────────────────────────────────────────────────────────────────────
// USAGE EXAMPLES (remove or move to a separate file)
// ─────────────────────────────────────────────────────────────────────────────

/**
 * Example 1 — Simple fetch wrapper (replace URL with your API)
 *
 * interface User {
 *   id: number;
 *   name: string;
 * }
 *
 * const fetchUsers = async ({ search, page, pageSize }: FetchOptionsParams): Promise<FetchOptionsResult<User>> => {
 *   const res = await fetch(
 *     `/api/users?q=${encodeURIComponent(search)}&page=${page}&pageSize=${pageSize}`
 *   );
 *   return res.json(); // expects { data: User[], totalCount: number }
 * };
 *
 * <DmPagingAutocomplete<User>
 *   fetchOptions={fetchUsers}
 *   label="User"
 *   getOptionLabel={(opt) => opt.name}
 *   isOptionEqualToValue={(opt, val) => opt.id === val.id}
 *   value={selectedUser}
 *   onChange={(_, val) => setSelectedUser(val as User | null)}
 * />
 *
 * ─────────────────────────────────────────────────────────────────────────────
 *
 * Example 2 — Axios + two independent instances
 *
 * const fetchCountries = async (params: FetchOptionsParams) => {
 *   const { data } = await axios.get<FetchOptionsResult<Country>>('/api/countries', { params });
 *   return data;
 * };
 *
 * const fetchCities = async (params: FetchOptionsParams) => {
 *   const { data } = await axios.get<FetchOptionsResult<City>>('/api/cities', { params });
 *   return data;
 * };
 *
 * // Two independent instances on the same page — each has its own state:
 * <DmPagingAutocomplete<Country> fetchOptions={fetchCountries} label="Country" ... />
 * <DmPagingAutocomplete<City>    fetchOptions={fetchCities}    label="City"    ... />
 */
