// shared-lib/src/reportFilter/FieldInput.tsx

import {
  alpha,
  Autocomplete,
  Box,
  Checkbox,
  Chip,
  FormControl,
  IconButton,
  InputAdornment,
  MenuItem,
  Select,
  TextField,
  Tooltip,
  useTheme,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import React, { useState } from 'react';
import CloseIcon from '@mui/icons-material/Close';
import SearchIcon from '@mui/icons-material/Search';
import { MultiColDropdown } from './MultiColDropdown';
import type { SelectionItem, ColDef } from './types';

// ─── Default toSelectionItem — covers common API shapes ──────────────────────
// Each FilterDef can override getCode/getName for non-standard shapes.
// This fallback handles the most common patterns automatically.

const defaultToSelectionItem = (raw: any): SelectionItem => {
  return {
    code: String(
      raw.code ??
      raw.sitecode ??
      raw.departmentcode ??
      raw.employeecode ??
      raw.employeetypecode ??
      ''
    ),
    name: String(
      raw.name ??
      raw.sitename ??
      raw.departmentname ??
      raw.employeename ??
      raw.employeetypename ??
      ''
    ),
  };
};

// ─── Props ────────────────────────────────────────────────────────────────────

export interface FieldInputProps {
  filterKey: string;
  type: string;
  options: any[];
  value: any;
  onChange: (v: any) => void;
  hasError?: boolean;
  fromDateValue?: Dayjs | null | string;
  toDateValue?: Dayjs | null | string;
  // Per-field overrides passed down from FilterDef
  colDefs?: ColDef[];
  getCode?: (raw: any) => string;
  getName?: (raw: any) => string;
}

// ─── Component ────────────────────────────────────────────────────────────────

export const FieldInput: React.FC<FieldInputProps> = ({
  filterKey,
  type,
  options,
  value,
  onChange,
  hasError = false,
  fromDateValue,
  toDateValue,
  colDefs = [],
  getCode,
  getName,
}): JSX.Element => {
  const theme = useTheme();
  const [selectSearch, setSelectSearch] = useState('');

  // Build toSelectionItem for this specific field using FilterDef overrides
  // if provided, otherwise fall back to the default shape-sniffing function
  const toSelectionItem = (raw: any): SelectionItem => {
    if (getCode && getName) {
      return { code: getCode(raw), name: getName(raw) };
    }
    if (getCode) {
      return { code: getCode(raw), name: defaultToSelectionItem(raw).name };
    }
    if (getName) {
      return { code: defaultToSelectionItem(raw).code, name: getName(raw) };
    }
    return defaultToSelectionItem(raw);
  };

  const sx = {
    '& .MuiOutlinedInput-root': {
      fontSize: '0.82rem',
      background: '#fff',
      borderRadius: 1.5,
    },
  };

  // ── MonthYear ─────────────────────────────────────────────────────────────
  if (type === 'MonthYear') {
    const dayjsValue =
      value && typeof value === 'string' ? dayjs(value) : null;

    return (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <DatePicker
            views={['year', 'month']}
            openTo="month"
            value={dayjsValue}
            onChange={(newVal) => {
              if (newVal && (newVal as Dayjs).isValid()) {
                onChange((newVal as Dayjs).startOf('month').toISOString());
              } else {
                onChange(null);
              }
            }}
            format="MMM-YYYY"
            slotProps={{
              textField: {
                size: 'small',
                fullWidth: true,
                placeholder: 'MMM-YYYY',
                error: hasError,
                sx,
              },
            }}
          />
          {dayjsValue && (
            <Tooltip title="Clear">
              <IconButton
                size="small"
                onClick={() => onChange(null)}
                sx={{ p: 0.4, flexShrink: 0 }}
              >
                <CloseIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </LocalizationProvider>
    );
  }

  // ── Date ──────────────────────────────────────────────────────────────────
  if (type === 'Date') {
    const dayjsValue =
      value && typeof value === 'string' && value.includes('T')
        ? dayjs(value)
        : null;

    return (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <DatePicker
            value={dayjsValue}
            onChange={(newValue) => onChange(newValue)}
            format="DD-MMM-YYYY"
            slotProps={{
              textField: {
                size: 'small',
                fullWidth: true,
                placeholder: 'DD-MMM-YYYY',
                error: hasError,
                sx,
              },
              field: { clearable: false },
            }}
          />
          {dayjsValue && (
            <Tooltip title="Clear date">
              <IconButton
                size="small"
                onClick={() => onChange(null)}
                sx={{
                  p: 0.4,
                  flexShrink: 0,
                  '&:hover': {
                    color: 'error.main',
                    background: alpha(theme.palette.error.main, 0.08),
                  },
                }}
              >
                <CloseIcon sx={{ fontSize: 15 }} />
              </IconButton>
            </Tooltip>
          )}
        </Box>
      </LocalizationProvider>
    );
  }

  // ── Select ────────────────────────────────────────────────────────────────
  if (type === 'Select') {
    const selected: SelectionItem[] = value || [];
    const selectedCodes = selected.map((v) => v.code);

    const filteredOptions = options.filter((opt) => {
      const item = toSelectionItem(opt);
      return (
        item.name.toLowerCase().includes(selectSearch.toLowerCase()) ||
        item.code.toLowerCase().includes(selectSearch.toLowerCase())
      );
    });

    return (
      <FormControl fullWidth size="small" sx={sx}>
        <Select
          multiple
          value={selectedCodes}
          onChange={(e) => {
            const codes = e.target.value as string[];
            onChange(
              codes.map((c) => {
                const raw = options.find(
                  (o) => toSelectionItem(o).code === c
                );
                return raw ? toSelectionItem(raw) : { code: c, name: c };
              })
            );
          }}
          displayEmpty
          onClose={() => setSelectSearch('')}
          renderValue={(sel: string[]) =>
            sel.length === 0 ? (
              <em style={{
                color: hasError ? theme.palette.error.main : '#bbb',
                fontSize: '0.78rem',
              }}>
                Select…
              </em>
            ) : (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.4 }}>
                {sel.slice(0, 2).map((code) => {
                  const item = selected.find((v) => v.code === code);
                  return (
                    <Chip
                      key={code}
                      label={item?.name ?? code}
                      size="small"
                      sx={{
                        fontSize: '0.68rem',
                        height: 20,
                        background: alpha(theme.palette.primary.main, 0.1),
                        color: 'primary.dark',
                        fontWeight: 600,
                        '& .MuiChip-label': { px: 0.8 },
                      }}
                    />
                  );
                })}
                {sel.length > 2 && (
                  <Chip
                    label={`+${sel.length - 2}`}
                    size="small"
                    sx={{ fontSize: '0.65rem', height: 20 }}
                  />
                )}
              </Box>
            )
          }
          MenuProps={{
            PaperProps: { sx: { maxHeight: 300, borderRadius: 2 } },
            disableAutoFocusItem: true,
          }}
        >
          <Box
            sx={{
              px: 1.5, py: 0.8,
              position: 'sticky', top: 0, zIndex: 1,
              background: '#fff',
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
            }}
            onKeyDown={(e) => e.stopPropagation()}
          >
            <TextField
              size="small"
              fullWidth
              placeholder="Search…"
              value={selectSearch}
              onChange={(e) => setSelectSearch(e.target.value)}
              autoFocus={false}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon sx={{ fontSize: 15, color: 'text.secondary' }} />
                  </InputAdornment>
                ),
                endAdornment: selectSearch ? (
                  <InputAdornment position="end">
                    <IconButton
                      size="small"
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setSelectSearch('');
                      }}
                      sx={{ p: 0.2 }}
                    >
                      <CloseIcon sx={{ fontSize: 13 }} />
                    </IconButton>
                  </InputAdornment>
                ) : null,
              }}
              sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.79rem', borderRadius: 1.5 } }}
              onClick={(e) => e.stopPropagation()}
            />
          </Box>

          {filteredOptions.length === 0 && (
            <MenuItem disabled sx={{ fontSize: '0.8rem', justifyContent: 'center' }}>
              No results found
            </MenuItem>
          )}

          {filteredOptions.map((opt) => {
            const item = toSelectionItem(opt);
            return (
              <MenuItem key={item.code} value={item.code} sx={{ fontSize: '0.82rem', py: 0.5 }}>
                <Checkbox size="small" checked={selectedCodes.includes(item.code)} sx={{ p: 0.5 }} />
                <Box sx={{ display: 'flex', gap: 1, alignItems: 'center' }}>
                  {item.name}
                </Box>
              </MenuItem>
            );
          })}
        </Select>
      </FormControl>
    );
  }

  // ── Help ──────────────────────────────────────────────────────────────────
  if (type === 'Help') {
    const selectedItem = value as SelectionItem | null;
    const matched = selectedItem
      ? options.find((o) => toSelectionItem(o).code === selectedItem.code) ?? null
      : null;

    return (
      <Autocomplete
        size="small"
        fullWidth
        options={options}
        getOptionLabel={(o) => toSelectionItem(o).name}
        isOptionEqualToValue={(a, b) =>
          toSelectionItem(a).code === toSelectionItem(b).code
        }
        value={matched}
        onChange={(_, v) => onChange(v ? toSelectionItem(v) : null)}
        filterOptions={(opts, state) => {
          const input = state.inputValue.toLowerCase();
          return opts.filter((o) => {
            const i = toSelectionItem(o);
            return (
              i.name.toLowerCase().includes(input) ||
              i.code.toLowerCase().includes(input)
            );
          });
        }}
        renderOption={(props, o) => (
          <Box component="li" {...props} sx={{ fontSize: '0.82rem' }}>
            {toSelectionItem(o).name}
          </Box>
        )}
        renderInput={(params) => (
          <TextField {...params} placeholder="Search…" error={hasError} sx={sx} />
        )}
      />
    );
  }

  // ── MultiColumnSelect / MultiColumnHelp ───────────────────────────────────
  if (type === 'MultiColumnSelect' || type === 'MultiColumnHelp') {
    // colDefs passed directly from FilterDef — no global lookup needed
    const codeKey = colDefs[0]?.key ?? 'code';
    const nameKey = colDefs[1]?.key ?? 'name';
    return (
      <MultiColDropdown
        colDefs={colDefs}
        options={options}
        multiSelect={type === 'MultiColumnSelect'}
        value={value ?? (type === 'MultiColumnSelect' ? [] : null)}
        onChange={onChange}
        getCode={(o) => getCode ? getCode(o) : String(o[codeKey] ?? '')}
        getName={(o) => getName ? getName(o) : String(o[nameKey] ?? '')}
        hasError={hasError}
      />
    );
  }

  // ── Text fallback ─────────────────────────────────────────────────────────
  return (
    <TextField
      size="small"
      fullWidth
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      placeholder="Enter value…"
      sx={sx}
    />
  );
};