import {
  useEffect,
  useRef,
  useState,
  useCallback,
  ChangeEvent,
} from 'react';
import {
  DataGrid,
  GridColDef,
  GridColumnHeaderParams,
  GridRowParams,
} from '@mui/x-data-grid';
import ArrowDropDownIcon from '@mui/icons-material/ArrowDropDown';
import ArrowDropUpIcon from '@mui/icons-material/ArrowDropUp';
import { InputAdornment, IconButton, Box, CircularProgress } from '@mui/material';
import DmTextfield from '../DmTextfield';

/* =======================
   Types
======================= */

interface FetchResponse<T> {
  data: T[];
  isLast: boolean;
}

interface DmMultiHelpProps<T extends Record<string, any>> {
  value: string;
  setValue: (value: string | T) => void;
  label?: string;
  required?: boolean;
  columns: GridColDef<T>[];
  rows?: T[];
  setRows: React.Dispatch<React.SetStateAction<T[]>>;
  setSelectedRow: (row: T) => void;
  fetchRows: (
    page: number,
    pageSize: number,
    field: string | null
  ) => Promise<FetchResponse<T>>;
  pageSize?: number;
  disabled?: boolean;
  sx?: object;
  error?: boolean;
  helperText?: string;
  defaultSortColumn?: string;
  defaultSortDirection?: 'asc' | 'desc';
  idField?: string;
  displayField?: string;
}

const ROW_HEIGHT = 40;
const MAX_ROWS_VISIBLE = 10;
const HEADER_HEIGHT = 45;
const GRID_MAX_HEIGHT = ROW_HEIGHT * MAX_ROWS_VISIBLE + HEADER_HEIGHT;

/* =======================
   Component
======================= */

function DmMultiHelp<T extends Record<string, any>>({
  value,
  setValue,
  label,
  required,
  columns,
  rows = [],
  setRows,
  setSelectedRow,
  fetchRows,
  pageSize = 10,
  disabled = false,
  error,
  helperText,
  idField = 'code',
  displayField,
  sx,
}: DmMultiHelpProps<T>) {
  const defaultDisplayField = displayField || columns[0]?.field || idField;

  const [selectedColumn, setSelectedColumn] = useState<string>(
    defaultDisplayField
  );
  const [isOpen, setIsOpen] = useState(false);
  const [fetchedRows, setFetchedRows] = useState<T[]>([]);
  const [loading, setLoading] = useState(false);

  // Refs — avoid stale closures and unwanted re-renders
  const containerRef = useRef<HTMLDivElement | null>(null);
  const dataGridRef = useRef<HTMLDivElement | null>(null);
  const pageRef = useRef(0);
  const isLastRef = useRef(false);
  const loadingRef = useRef(false);   // mirror loading without re-render dep
  const searchRef = useRef(value);    // always-current search string
  const columnRef = useRef(selectedColumn); // always-current column

  // Keep refs in sync
  useEffect(() => { searchRef.current = value; }, [value]);
  useEffect(() => { columnRef.current = selectedColumn; }, [selectedColumn]);

  /* =======================
     Core fetch — stable reference, reads from refs
  ======================= */

  const fetchPage = useCallback(
    async (page: number, reset: boolean) => {
      if (loadingRef.current) return;
      if (!reset && isLastRef.current) return;

      loadingRef.current = true;
      setLoading(true);

      try {
        const response = await fetchRows(page, pageSize, columnRef.current);

        setFetchedRows((prev) => {
          const next = reset ? response.data : [...prev, ...response.data];
          // Sync parent rows once, not on every append
          setRows(next);
          return next;
        });

        isLastRef.current = response.isLast;
        pageRef.current = page;
      } catch (err) {
        console.error('DmMultiHelp fetch error:', err);
      } finally {
        loadingRef.current = false;
        setLoading(false);
      }
    },
    [fetchRows, pageSize, setRows]
  );

  /* =======================
     Open → initial load
  ======================= */

  useEffect(() => {
    if (!isOpen) return;
    isLastRef.current = false;
    setFetchedRows([]);
    fetchPage(0, true);
  }, [isOpen]); // intentionally excludes fetchPage — open is the trigger

  /* =======================
     Search / column change → debounced reload
  ======================= */

  const debounceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const triggerSearch = useCallback(() => {
    if (!isOpen) return;
    if (debounceRef.current) clearTimeout(debounceRef.current);

    debounceRef.current = setTimeout(() => {
      isLastRef.current = false;
      setFetchedRows([]);
      fetchPage(0, true);
    }, 300);
  }, [isOpen, fetchPage]);

  // Only re-search when value changes while open (not on row-select)
  const prevValueRef = useRef(value);
  useEffect(() => {
    if (prevValueRef.current === value) return;
    prevValueRef.current = value;
    if (isOpen) triggerSearch();
  }, [value, isOpen, triggerSearch]);

  /* =======================
     Infinite scroll
  ======================= */

  useEffect(() => {
    if (!isOpen) return;

    const gridScroller = dataGridRef.current?.querySelector<HTMLDivElement>(
      '.MuiDataGrid-virtualScroller'
    );
    if (!gridScroller) return;

    const handleScroll = () => {
      const { scrollHeight, scrollTop, clientHeight } = gridScroller;
      const nearBottom = scrollHeight - scrollTop - clientHeight < 5;

      if (nearBottom && !loadingRef.current && !isLastRef.current) {
        fetchPage(pageRef.current + 1, false);
      }
    };

    gridScroller.addEventListener('scroll', handleScroll, { passive: true });
    return () => gridScroller.removeEventListener('scroll', handleScroll);
  }, [isOpen, fetchPage]);

  /* =======================
     Click-outside close
  ======================= */

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  /* =======================
     Handlers
  ======================= */

  const handleColumnHeaderClick = (params: GridColumnHeaderParams) => {
    setSelectedColumn(params.field);
    // Re-fetch with new column as search field
    if (debounceRef.current) clearTimeout(debounceRef.current);
    isLastRef.current = false;
    setFetchedRows([]);
    fetchPage(0, true);
  };

  const handleSearch = (e: ChangeEvent<HTMLInputElement>) => {
    setValue(e.target.value);
    if (!isOpen) setIsOpen(true);
    // Search useEffect above will handle re-fetch via triggerSearch
  };

  const handleRowClick = (params: GridRowParams<T>) => {
    const selected = fetchedRows.find((row) => String(row[idField]) === String(params.id));
    if (selected) {
      setValue(selected);        // parent sets display value
      setSelectedRow(selected);
      setIsOpen(false);
    }
  };

  /* =======================
     Derived
  ======================= */

  const getDisplayValue = (): string => {
    if (typeof value === 'string') return value;
    if (value && typeof value === 'object') return (value as any)[defaultDisplayField] ?? '';
    return '';
  };

  const enhancedColumns: GridColDef<T>[] = columns.map((col) => ({
    ...col,
    sortable: false, // server-side only — disable MUI client sort arrows
    headerClassName: col.field === selectedColumn ? 'selected-column-header' : '',
  }));

  /* =======================
     Render
  ======================= */

  return (
    <Box ref={containerRef} sx={{ position: 'relative', width: '100%' }}>
      <DmTextfield
        label={label}
        required={required}
        value={getDisplayValue()}
        onChange={handleSearch}
        onClick={() => !disabled && setIsOpen(true)}
        size="small"
        fullWidth
        disabled={disabled}
        InputProps={{
          endAdornment: (
            <InputAdornment position="end">
              <IconButton
                onClick={(e) => {
                  e.stopPropagation();
                  if (!disabled) setIsOpen((prev) => !prev);
                }}
                edge="end"
              >
                {isOpen ? <ArrowDropUpIcon /> : <ArrowDropDownIcon />}
              </IconButton>
            </InputAdornment>
          ),
        }}
        sx={{
          '& .MuiOutlinedInput-root': {
            borderRadius: '6px',
            '&.Mui-focused fieldset': {
              borderColor: '#0B3C5D',
              borderWidth: '2px',
            },
          },
          '& .MuiInputLabel-root': { fontSize: '14px' },
          ...sx,
        }}
        error={error}
        helperText={helperText}
      />

      {isOpen && (
        <Box
          ref={dataGridRef}
          sx={{
            position: 'absolute',
            top: '100%',
            left: 0,
            right: 0,
            zIndex: 1300,
            mt: 0.5,
            maxHeight: `${GRID_MAX_HEIGHT}px`,
            overflow: 'hidden',
            boxShadow: '0 4px 20px rgba(0,0,0,0.15)',
            borderRadius: '8px',
            backgroundColor: 'white',
            '& .MuiDataGrid-root': {
              height: '100% !important',
              maxHeight: `${GRID_MAX_HEIGHT}px`,
            },
            '& .MuiDataGrid-virtualScroller': {
              maxHeight: `${GRID_MAX_HEIGHT - HEADER_HEIGHT}px`,
            },
          }}
        >
          <DataGrid
            rows={fetchedRows.map((row) => ({ ...row, id: String(row[idField]) }))}
            columns={enhancedColumns}
            onColumnHeaderClick={handleColumnHeaderClick}
            onRowClick={handleRowClick}
            disableRowSelectionOnClick
            disableColumnResize
            disableColumnMenu
            disableDensitySelector
            hideFooter
            rowHeight={ROW_HEIGHT}
            columnHeaderHeight={HEADER_HEIGHT}
            sx={{
              '& .MuiDataGrid-columnHeaders': {
                backgroundColor: '#0B3C5D',
                color: '#ffffff',
                minHeight: HEADER_HEIGHT,
                maxHeight: HEADER_HEIGHT,
              },
              '& .MuiDataGrid-columnHeader': {
                backgroundColor: '#0B3C5D',
              },
              '& .selected-column-header': {
                backgroundColor: '#b3cccc !important',
                '& .MuiDataGrid-columnHeaderTitleContainer': {
                  borderRight: '2px solid #ffffff',
                },
              },
              '& .MuiDataGrid-columnHeaderTitle': {
                color: '#ffffff',
                fontWeight: 600,
                fontSize: '10px',
              },
              '& .MuiDataGrid-cell': {
                fontSize: '9.1px',
                paddingY: '1px',
              },
              '& .MuiDataGrid-root': { border: 'none' },
              '& .even-row': { backgroundColor: '#f5f5f5' },
              '& .odd-row': { backgroundColor: '#eaeaea' },
            }}
            slots={{
              noRowsOverlay: () => (
                <Box sx={{ p: 3, textAlign: 'center', color: '#666', fontSize: '14px' }}>
                  No records found
                </Box>
              ),
              loadingOverlay: () => (
                <Box
                  sx={{
                    p: 3,
                    textAlign: 'center',
                    display: 'flex',
                    justifyContent: 'center',
                    alignItems: 'center',
                    height: '100px',
                  }}
                >
                  <CircularProgress size={24} />
                </Box>
              ),
            }}
            loading={loading}
          />
        </Box>
      )}
    </Box>
  );
}

export default DmMultiHelp;