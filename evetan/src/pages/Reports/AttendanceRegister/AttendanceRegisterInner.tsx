// AttendanceRegisterInner.tsx
import React, { useEffect, useRef, useState } from 'react';
import {
  alpha,
  AppBar,
  Autocomplete,
  Box,
  Button,
  Checkbox,
  Chip,
  ClickAwayListener,
  Container,
  Fade,
  FormControl,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  Popper,
  Select,
  Stack,
  TextField,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import type { Dayjs } from 'dayjs';
import { Provider, useDispatch, useSelector } from 'react-redux';
import type { ThunkDispatch, AnyAction } from '@reduxjs/toolkit';

import AssessmentIcon from '@mui/icons-material/Assessment';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CloseIcon from '@mui/icons-material/Close';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import PrintIcon from '@mui/icons-material/Print';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import SearchIcon from '@mui/icons-material/Search';
import TableViewIcon from '@mui/icons-material/TableView';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import {
  buildReportPayload,
  fetchDepartments,
  fetchEmployees,
  fetchSites,
  resetFields,
  setExportLoading,
  setFieldHidden,
  setFieldValue,
  toggleAllHidden,
  type SelectionItem,
  type AttendanceReportState,
} from './attendanceReportSlice';
import { useAuthContext } from '@dataman-erp/shared-ts';
import { downloadAttendanceExcel } from '../../../services/AttendanceRegisterApis/api';
import { filters } from './filterModel';
import attendanceRegisterStore from './store';

type RootState = { attendanceRegister: AttendanceReportState };
type AppDispatch = ThunkDispatch<RootState, unknown, AnyAction>;

/** Caption lookup used by buildReportPayload */
const CAPTIONS: Record<string, string> = Object.fromEntries(
  filters.map((f) => [f.key, f.caption])
);

// ─── Mandatory fields ─────────────────────────────────────────────────────────
const MANDATORY_KEYS = ['fromDate', 'toDate', 'site'];

// ─── Column definitions per key ───────────────────────────────────────────────

interface ColDef {
  key: string;
  header: string;
  width: number | string;
  badge?: boolean;
}

const MULTI_COL_DEFS: Record<string, ColDef[]> = {
  designation: [
    { key: 'designationCode', header: 'Code', width: 72 },
    { key: 'designationName', header: 'Name', width: '1fr' },
    { key: 'departmentName', header: 'Department', width: 110, badge: true },
  ],
  distributor: [
    { key: 'distributorCode', header: 'Code', width: 72 },
    { key: 'distributorName', header: 'Name', width: '1fr' },
    { key: 'regionName', header: 'Region', width: 100, badge: true },
  ],
};

// For Select fields: map to {code, name} adapters
const toSelectionItem = (key: string, raw: any): SelectionItem => {
  const MAP: Record<string, { code: string; name: string }> = {
    site: { code: raw.sitecode, name: raw.sitename },
    department: { code: raw.departmentcode, name: raw.departmentname },
    employee: { code: raw.employeecode, name: raw.employeename },
    recordType: { code: raw.code, name: raw.name },
  };
  return MAP[key] ?? { code: raw.code ?? '', name: raw.name ?? '' };
};

// ─── MultiColDropdown ─────────────────────────────────────────────────────────

interface MultiColDropdownProps {
  colDefs: ColDef[];
  options: any[];
  multiSelect: boolean;
  value: SelectionItem[] | SelectionItem | null;
  onChange: (v: SelectionItem[] | SelectionItem | null) => void;
  getCode: (o: any) => string;
  getName: (o: any) => string;
  placeholder?: string;
  hasError?: boolean;
}

const MultiColDropdown: React.FC<MultiColDropdownProps> = ({
  colDefs,
  options,
  multiSelect,
  value,
  onChange,
  getCode,
  getName,
  placeholder = 'Select…',
  hasError = false,
}) => {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const anchorRef = useRef<HTMLDivElement>(null);

  const filtered = options.filter((o) =>
    colDefs.some((c) =>
      String(o[c.key] ?? '')
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  );

  const isSelected = (o: any) => {
    const code = getCode(o);
    if (multiSelect)
      return (value as SelectionItem[]).some((v) => v.code === code);
    return (value as SelectionItem | null)?.code === code;
  };

  const toggle = (o: any) => {
    const item: SelectionItem = { code: getCode(o), name: getName(o) };
    if (multiSelect) {
      const arr = (value as SelectionItem[]) || [];
      onChange(
        isSelected(o) ? arr.filter((v) => v.code !== item.code) : [...arr, item]
      );
    } else {
      onChange(isSelected(o) ? null : item);
      setOpen(false);
      setSearch('');
    }
  };

  const selectedLabels: string[] = multiSelect
    ? (value as SelectionItem[]).map((v) => v.name)
    : value
    ? [(value as SelectionItem).name]
    : [];

  const gridCols = colDefs
    .map((c) => (typeof c.width === 'number' ? `${c.width}px` : c.width))
    .join(' ');

  useEffect(() => {
    const h = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);

  const allFiltered =
    filtered.length > 0 && filtered.every((o) => isSelected(o));
  const someFiltered = filtered.some((o) => isSelected(o)) && !allFiltered;

  const borderColor = hasError
    ? theme.palette.error.main
    : open
    ? theme.palette.primary.main
    : alpha('#000', 0.23);

  const boxShadow = hasError
    ? `0 0 0 2px ${alpha(theme.palette.error.main, 0.15)}`
    : open
    ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.15)}`
    : 'none';

  return (
    <ClickAwayListener
      onClickAway={() => {
        setOpen(false);
        setSearch('');
      }}
    >
      <Box sx={{ position: 'relative', width: '100%' }}>
        {/* Trigger */}
        <Box
          ref={anchorRef}
          onClick={() => setOpen((p) => !p)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 0.4,
            minHeight: 34,
            px: 1,
            py: 0.4,
            border: `1px solid`,
            borderColor,
            borderRadius: 1.5,
            cursor: 'pointer',
            background: '#fff',
            transition: 'border-color 0.15s',
            boxShadow,
            '&:hover': {
              borderColor: hasError
                ? theme.palette.error.main
                : theme.palette.primary.main,
            },
          }}
        >
          {selectedLabels.length === 0 ? (
            <Typography
              sx={{
                fontSize: '0.78rem',
                color: hasError ? theme.palette.error.main : '#bbb',
                userSelect: 'none',
                flexGrow: 1,
              }}
            >
              {placeholder}
            </Typography>
          ) : (
            <>
              {selectedLabels.slice(0, 2).map((lbl) => (
                <Chip
                  key={lbl}
                  label={lbl}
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
              ))}
              {selectedLabels.length > 2 && (
                <Chip
                  label={`+${selectedLabels.length - 2}`}
                  size="small"
                  sx={{
                    fontSize: '0.65rem',
                    height: 20,
                    background: alpha(theme.palette.primary.main, 0.07),
                    color: 'primary.main',
                  }}
                />
              )}
            </>
          )}
          <Box
            sx={{
              ml: 'auto',
              display: 'flex',
              alignItems: 'center',
              pl: 0.5,
              flexShrink: 0,
            }}
          >
            {selectedLabels.length > 0 && (
              <IconButton
                size="small"
                onClick={(e) => {
                  e.stopPropagation();
                  onChange(multiSelect ? [] : null);
                }}
                sx={{ p: 0.2 }}
              >
                <CloseIcon sx={{ fontSize: 13, color: 'text.primary' }} />
              </IconButton>
            )}
            <KeyboardArrowDownIcon
              sx={{
                fontSize: 18,
                color: 'text.primary',
                transition: 'transform 0.2s',
                transform: open ? 'rotate(180deg)' : 'none',
              }}
            />
          </Box>
        </Box>

        {/* Popper */}
        <Popper
          open={open}
          anchorEl={anchorRef.current}
          placement="bottom-start"
          transition
          style={{
            zIndex: 1400,
            width: anchorRef.current
              ? Math.max(anchorRef.current.offsetWidth, 400)
              : 400,
          }}
        >
          {({ TransitionProps }) => (
            <Fade {...TransitionProps} timeout={160}>
              <Paper
                elevation={8}
                sx={{
                  mt: 0.5,
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: `1px solid ${alpha(
                    theme.palette.primary.main,
                    0.15
                  )}`,
                  boxShadow: '0 8px 32px rgba(15,35,110,0.14)',
                }}
              >
                {/* Search */}
                <Box
                  sx={{
                    px: 1.5,
                    py: 1,
                    borderBottom: `1px solid ${alpha(
                      theme.palette.divider,
                      0.5
                    )}`,
                    background: alpha(theme.palette.primary.main, 0.03),
                  }}
                >
                  <TextField
                    size="small"
                    fullWidth
                    autoFocus
                    placeholder="Search…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon
                            sx={{ fontSize: 16, color: 'text.primary' }}
                          />
                        </InputAdornment>
                      ),
                      endAdornment: search ? (
                        <InputAdornment position="end">
                          <IconButton
                            size="small"
                            onClick={() => setSearch('')}
                            sx={{ p: 0.2 }}
                          >
                            <CloseIcon sx={{ fontSize: 13 }} />
                          </IconButton>
                        </InputAdornment>
                      ) : null,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        fontSize: '0.8rem',
                        borderRadius: 1.5,
                      },
                    }}
                  />
                </Box>

                {/* Column headers */}
                <Box
                  sx={{
                    display: 'grid',
                    gridTemplateColumns: `${
                      multiSelect ? '28px ' : ''
                    }${gridCols}`,
                    px: 1,
                    py: 0.6,
                    gap: 1,
                    borderBottom: `2px solid ${alpha(
                      theme.palette.primary.main,
                      0.1
                    )}`,
                    background: alpha(theme.palette.primary.main, 0.05),
                  }}
                >
                  {multiSelect && (
                    <Checkbox
                      size="small"
                      checked={allFiltered}
                      indeterminate={someFiltered}
                      onChange={() => {
                        if (allFiltered)
                          onChange(
                            (value as SelectionItem[]).filter(
                              (v) =>
                                !filtered.find((o) => getCode(o) === v.code)
                            )
                          );
                        else {
                          const toAdd = filtered
                            .filter((o) => !isSelected(o))
                            .map((o) => ({
                              code: getCode(o),
                              name: getName(o),
                            }));
                          onChange([...(value as SelectionItem[]), ...toAdd]);
                        }
                      }}
                      sx={{ p: 0.3 }}
                    />
                  )}
                  {colDefs.map((col) => (
                    <Typography
                      key={col.key}
                      sx={{
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        color: 'primary.main',
                        letterSpacing: 0.8,
                        textTransform: 'uppercase',
                        whiteSpace: 'nowrap',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                      }}
                    >
                      {col.header}
                    </Typography>
                  ))}
                </Box>

                {/* Rows */}
                <Box sx={{ maxHeight: 240, overflowY: 'auto' }}>
                  {filtered.length === 0 ? (
                    <Box sx={{ py: 3, textAlign: 'center' }}>
                      <Typography
                        sx={{ fontSize: '0.78rem', color: 'text.primary' }}
                      >
                        No results found
                      </Typography>
                    </Box>
                  ) : (
                    filtered.map((opt, idx) => {
                      const sel = isSelected(opt);
                      return (
                        <Box
                          key={getCode(opt)}
                          onClick={() => toggle(opt)}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: `${
                              multiSelect ? '28px ' : ''
                            }${gridCols}`,
                            alignItems: 'center',
                            px: 1,
                            py: 0.55,
                            gap: 1,
                            cursor: 'pointer',
                            background: sel
                              ? alpha(theme.palette.primary.main, 0.07)
                              : idx % 2 === 0
                              ? '#fff'
                              : alpha(theme.palette.primary.main, 0.018),
                            borderBottom: `1px solid ${alpha(
                              theme.palette.divider,
                              0.4
                            )}`,
                            transition: 'background 0.1s',
                            '&:hover': {
                              background: alpha(
                                theme.palette.primary.main,
                                0.1
                              ),
                            },
                          }}
                        >
                          {multiSelect && (
                            <Checkbox
                              size="small"
                              checked={sel}
                              onChange={() => toggle(opt)}
                              onClick={(e) => e.stopPropagation()}
                              icon={
                                <CheckBoxOutlineBlankIcon
                                  sx={{ fontSize: 16 }}
                                />
                              }
                              checkedIcon={
                                <CheckBoxIcon sx={{ fontSize: 16 }} />
                              }
                              sx={{
                                p: 0.2,
                                color: sel
                                  ? 'primary.main'
                                  : alpha('#000', 0.3),
                              }}
                            />
                          )}
                          {colDefs.map((col, ci) => (
                            <Typography
                              key={col.key}
                              sx={{
                                fontSize: '0.79rem',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                                fontWeight: sel && ci === 1 ? 600 : 400,
                                color: sel ? 'primary.dark' : 'text.primary',
                              }}
                            >
                              {ci === 0 ? (
                                <Box
                                  component="span"
                                  sx={{
                                    display: 'inline-block',
                                    px: 0.7,
                                    py: 0.1,
                                    borderRadius: 1,
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    background: alpha(
                                      theme.palette.primary.main,
                                      0.1
                                    ),
                                    color: 'primary.dark',
                                    fontFamily: 'monospace',
                                  }}
                                >
                                  {opt[col.key]}
                                </Box>
                              ) : col.badge ? (
                                <Box
                                  component="span"
                                  sx={{
                                    display: 'inline-block',
                                    px: 0.7,
                                    py: 0.1,
                                    borderRadius: 1,
                                    fontSize: '0.68rem',
                                    background: alpha('#9c27b0', 0.08),
                                    color: '#6a1b9a',
                                  }}
                                >
                                  {opt[col.key]}
                                </Box>
                              ) : (
                                opt[col.key]
                              )}
                            </Typography>
                          ))}
                        </Box>
                      );
                    })
                  )}
                </Box>

                {/* Footer */}
                <Box
                  sx={{
                    px: 1.5,
                    py: 0.8,
                    borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    background: alpha(theme.palette.primary.main, 0.03),
                  }}
                >
                  <Typography
                    sx={{ fontSize: '0.7rem', color: 'text.primary' }}
                  >
                    {multiSelect && (value as SelectionItem[]).length > 0 ? (
                      <>
                        <b style={{ color: theme.palette.primary.main }}>
                          {(value as SelectionItem[]).length}
                        </b>{' '}
                        selected of {options.length}
                      </>
                    ) : (
                      `${options.length} available`
                    )}
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    {multiSelect && (value as SelectionItem[]).length > 0 && (
                      <Button
                        size="small"
                        onClick={() => onChange([])}
                        sx={{
                          fontSize: '0.7rem',
                          py: 0.2,
                          textTransform: 'none',
                          color: 'error.main',
                        }}
                      >
                        Clear all
                      </Button>
                    )}
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => {
                        setOpen(false);
                        setSearch('');
                      }}
                      sx={{
                        fontSize: '0.7rem',
                        py: 0.2,
                        px: 1.5,
                        textTransform: 'none',
                        borderRadius: 1.5,
                      }}
                    >
                      Done
                    </Button>
                  </Stack>
                </Box>
              </Paper>
            </Fade>
          )}
        </Popper>
      </Box>
    </ClickAwayListener>
  );
};

// ─── FieldInput ───────────────────────────────────────────────────────────────

interface FieldInputProps {
  filterKey: string;
  type: string;
  options: any[];
  value: any;
  onChange: (v: any) => void;
  hasError?: boolean;
  // For cross-field date validation
  fromDateValue?: Dayjs | null | string;
  toDateValue?: Dayjs | null | string;
}

const FieldInput: React.FC<FieldInputProps> = ({
  filterKey,
  type,
  options,
  value,
  onChange,
  hasError = false,
  fromDateValue,
  toDateValue,
}) => {
  const theme = useTheme();
  const [selectSearch, setSelectSearch] = useState('');

  const errorSx = hasError
    ? {
        '& .MuiOutlinedInput-notchedOutline': {
          borderColor: `${theme.palette.error.main} !important`,
        },
        '& .MuiOutlinedInput-root:hover .MuiOutlinedInput-notchedOutline': {
          borderColor: `${theme.palette.error.main} !important`,
        },
        '& .MuiOutlinedInput-root.Mui-focused .MuiOutlinedInput-notchedOutline':
          {
            borderColor: `${theme.palette.error.main} !important`,
            borderWidth: '2px !important',
          },
      }
    : {};

  const sx = {
    '& .MuiOutlinedInput-root': {
      fontSize: '0.82rem',
      background: '#fff',
      borderRadius: 1.5,
    },
  };

  // Date
  // In the FieldInput component, update the Date section:
  if (type === 'Date') {
    // ✅ Convert ISO string back to Dayjs for the picker
    const dayjsValue =
      value && typeof value === 'string'
        ? value.includes('T')
          ? dayjs(value)
          : null
        : null;

    // Compute min/max for validation - convert strings to Dayjs objects
    let minDate: Dayjs | undefined;
    let maxDate: Dayjs | undefined;

    if (filterKey === 'toDate' && fromDateValue) {
      const fromDayjs = dayjs(fromDateValue);
      if (fromDayjs.isValid()) {
        minDate = fromDayjs;
        maxDate = fromDayjs.add(30, 'day');
      }
    }
    if (filterKey === 'fromDate' && toDateValue) {
      const toDayjs = dayjs(toDateValue);
      if (toDayjs.isValid()) {
        minDate = toDayjs.subtract(30, 'day');
        maxDate = toDayjs;
      }
    }

    return (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          <DatePicker
            value={dayjsValue}
            onChange={(newValue) => {
              // onChange will pass Dayjs, which will be converted in handleDateChange
              onChange(newValue);
            }}
            format="DD-MMM-YYYY"
            // minDate={minDate}
            // maxDate={maxDate}
            slotProps={{
              textField: {
                size: 'small',
                fullWidth: true,
                placeholder: 'DD-MMM-YYYY',
                error: hasError,
                sx,
              },
              field: {
                clearable: false,
              },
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
                  color: 'text.primary',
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

  // Select → multi-select MUI dropdown
  if (type === 'Select') {
    const selected: SelectionItem[] = value || [];
    const selectedCodes = selected.map((v) => v.code);

    // Filter options based on search
    const filteredOptions = options.filter((opt) => {
      const item = toSelectionItem(filterKey, opt);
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
                  (o) => toSelectionItem(filterKey, o).code === c
                );
                return raw
                  ? toSelectionItem(filterKey, raw)
                  : { code: c, name: c };
              })
            );
          }}
          displayEmpty
          // Stop closing on search interactions
          onClose={() => setSelectSearch('')}
          renderValue={(sel: string[]) =>
            sel.length === 0 ? (
              <em
                style={{
                  color: hasError ? theme.palette.error.main : '#bbb',
                  fontSize: '0.78rem',
                }}
              >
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
            // Keep menu open on search box interactions
            disableAutoFocusItem: true,
          }}
        >
          {/* Search box pinned at top of dropdown */}
          <Box
            sx={{
              px: 1.5,
              py: 0.8,
              position: 'sticky',
              top: 0,
              zIndex: 1,
              background: '#fff',
              borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
            }}
            onKeyDown={(e) => e.stopPropagation()} // prevent MUI Select from hijacking key input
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
                    <SearchIcon
                      sx={{ fontSize: 15, color: 'text.secondary' }}
                    />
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
              sx={{
                '& .MuiOutlinedInput-root': {
                  fontSize: '0.79rem',
                  borderRadius: 1.5,
                },
              }}
              onClick={(e) => e.stopPropagation()}
            />
          </Box>

          {filteredOptions.length === 0 && (
            <MenuItem
              disabled
              sx={{
                fontSize: '0.8rem',
                justifyContent: 'center',
                color: 'text.secondary',
              }}
            >
              No results found
            </MenuItem>
          )}

          {filteredOptions.map((opt) => {
            const item = toSelectionItem(filterKey, opt);
            return (
              <MenuItem
                key={item.code}
                value={item.code}
                sx={{ fontSize: '0.82rem', py: 0.5 }}
              >
                <Checkbox
                  size="small"
                  checked={selectedCodes.includes(item.code)}
                  sx={{ p: 0.5 }}
                />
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

  // ── Help → Autocomplete single selection ─────────────────────────────────
  if (type === 'Help') {
    const selectedItem = value as SelectionItem | null;
    const matched = selectedItem
      ? options.find(
          (o) => toSelectionItem(filterKey, o).code === selectedItem.code
        ) ?? null
      : null;
    return (
      <Autocomplete
        size="small"
        fullWidth
        options={options}
        getOptionLabel={(o) => {
          const i = toSelectionItem(filterKey, o);
          return `${i.name}`;
        }}
        isOptionEqualToValue={(a, b) =>
          toSelectionItem(filterKey, a).code ===
          toSelectionItem(filterKey, b).code
        }
        value={matched}
        onChange={(_, v) => onChange(v ? toSelectionItem(filterKey, v) : null)}
        filterOptions={(opts, state) => {
          const input = state.inputValue.toLowerCase();
          return opts.filter((o) => {
            const i = toSelectionItem(filterKey, o);
            return (
              i.name.toLowerCase().includes(input) ||
              i.code.toLowerCase().includes(input)
            );
          });
        }}
        renderOption={(props, o) => {
          const item = toSelectionItem(filterKey, o);
          return (
            <Box component="li" {...props} sx={{ fontSize: '0.82rem', gap: 1 }}>
              {item.name}
            </Box>
          );
        }}
        renderInput={(params) => (
          <TextField
            {...params}
            placeholder="Search…"
            error={hasError}
            sx={sx}
          />
        )}
      />
    );
  }

  // ── MultiColumnSelect / MultiColumnHelp ──────────────────────────────────
  if (type === 'MultiColumnSelect' || type === 'MultiColumnHelp') {
    const colDefs = MULTI_COL_DEFS[filterKey] ?? [];
    const codeKey = colDefs[0]?.key ?? 'code';
    const nameKey = colDefs[1]?.key ?? 'name';
    return (
      <MultiColDropdown
        colDefs={colDefs}
        options={options}
        multiSelect={type === 'MultiColumnSelect'}
        value={value ?? (type === 'MultiColumnSelect' ? [] : null)}
        onChange={onChange}
        getCode={(o) => String(o[codeKey] ?? '')}
        getName={(o) => String(o[nameKey] ?? '')}
        hasError={hasError}
      />
    );
  }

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

// ─── FilterRow ────────────────────────────────────────────────────────────────

interface FilterRowProps {
  caption: string;
  filterKey: string;
  type: string;
  options: any[];
  hidden: boolean;
  value: any;
  onHide: (v: boolean) => void;
  onValue: (v: any) => void;
  isEven: boolean;
  hasError?: boolean;
  fromDateValue?: Dayjs | null | string;
  toDateValue?: Dayjs | null | string;
}

const FilterRow: React.FC<FilterRowProps> = ({
  caption,
  filterKey,
  type,
  options,
  hidden,
  value,
  onHide,
  onValue,
  isEven,
  hasError = false,
  fromDateValue,
  toDateValue,
}) => {
  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down('sm'));

  const hasValue = (() => {
    if (value === null || value === undefined) return false;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object' && 'code' in value) return !!value.code;
    return true;
  })();

  const selectedCount =
    (type === 'Select' || type === 'MultiColumnSelect') && Array.isArray(value)
      ? value.length
      : 0;

  const isMandatory = MANDATORY_KEYS.includes(filterKey);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: isSm
          ? '32px 1fr'
          : '32px minmax(140px, 200px) 1fr',
        gridTemplateRows: isSm ? 'auto auto' : undefined,
        alignItems: 'center',
        gap: { xs: 0.5, sm: 1 },
        px: { xs: 1.5, sm: 2.5 },
        py: { xs: 0.8, sm: 0.7 },
        background: hasError
          ? alpha(theme.palette.error.main, 0.04)
          : hidden
          ? alpha('#ff5252', 0.04)
          : isEven
          ? '#fff'
          : alpha(theme.palette.primary.main, 0.018),
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
        borderLeft: hasError
          ? `3px solid ${theme.palette.error.main}`
          : '3px solid transparent',
        transition: 'background 0.15s',
        '&:hover': {
          background: hasError
            ? alpha(theme.palette.error.main, 0.06)
            : alpha(theme.palette.primary.main, 0.04),
        },
      }}
    >
      <Tooltip
        title={hidden ? 'Will be hidden in report' : 'Click to hide in report'}
        placement="right"
      >
        <Checkbox
          size="small"
          checked={hidden}
          onChange={(e) => onHide(e.target.checked)}
          sx={{
            p: 0.3,
            color: hidden ? 'error.main' : alpha('#000', 0.28),
            '&.Mui-checked': { color: 'error.main' },
          }}
        />
      </Tooltip>

      <Stack
        direction="row"
        alignItems="center"
        spacing={0.5}
        sx={isSm ? { gridColumn: '2/3' } : {}}
      >
        {hidden && (
          <VisibilityOffIcon
            sx={{ fontSize: 13, color: 'error.light', flexShrink: 0 }}
          />
        )}
        <Typography
          sx={{
            fontSize: { xs: '0.8rem', sm: '0.82rem' },
            color: hasError
              ? 'error.main'
              : hidden
              ? 'text.disabled'
              : 'text.primary',
            fontWeight: hasValue && !hidden ? 600 : 400,
            textDecoration: hidden ? 'line-through' : 'none',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {caption}
          {isMandatory && (
            <Box
              component="span"
              sx={{ color: 'error.main', ml: 0.3, fontWeight: 700 }}
            >
              *
            </Box>
          )}
        </Typography>
        {selectedCount > 0 && !hidden && (
          <Box
            sx={{
              minWidth: 18,
              height: 18,
              borderRadius: 99,
              background: theme.palette.primary.main,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Typography
              sx={{
                fontSize: '0.6rem',
                color: '#fff',
                fontWeight: 700,
                lineHeight: 1,
              }}
            >
              {selectedCount}
            </Typography>
          </Box>
        )}
        {hasError && (
          <Typography
            sx={{
              fontSize: '0.68rem',
              color: 'error.main',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            Required
          </Typography>
        )}
      </Stack>

      <Box sx={isSm ? { gridColumn: '2/3', pb: 0.5 } : {}}>
        <FieldInput
          filterKey={filterKey}
          type={type}
          options={options}
          value={value}
          onChange={onValue}
          hasError={hasError}
          fromDateValue={fromDateValue}
          toDateValue={toDateValue}
        />
      </Box>
    </Box>
  );
};

// ─── Validation helpers ───────────────────────────────────────────────────────

// const isMissingValue = (value: any): boolean => {
//   if (value === null || value === undefined) return true;
//   if (Array.isArray(value)) return value.length === 0;
//   if (typeof value === 'object' && 'code' in value) return !value.code;
//   // Dayjs
//   if (typeof value === 'object' && 'isValid' in value)
//     return !(value as Dayjs).isValid();
//   return false;
// };
const isMissingValue = (value: any): boolean => {
  if (value === null || value === undefined) return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object' && 'code' in value) return !value.code;
  // ✅ Check ISO string dates
  if (typeof value === 'string' && value.includes('T')) {
    return !dayjs(value).isValid();
  }
  return false;
};

// ─── Main Component ───────────────────────────────────────────────────────────

const AttendanceRegisterInner = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const dispatch = useDispatch<AppDispatch>();
  const { token, selectedSite } = useAuthContext();
  const config = { headers: { Authorization: token || '' } };
  useEffect(() => {
    if (selectedSite?.code != null) {
      const siteItem: SelectionItem = {
        code: String(selectedSite.code), // "1" — from selectedSite.code (numeric)
        name: selectedSite.name ?? String(selectedSite.code), // "Head office [DDP]"
      };
      dispatch(setFieldValue({ key: 'site', value: [siteItem] }));
    }
  }, [selectedSite?.code]);

  const fields = useSelector(
    (state: RootState) => state.attendanceRegister.fields
  );
  const options = useSelector(
    (state: RootState) => state.attendanceRegister.options
  );
  const exportLoading = useSelector(
    (state: RootState) => state.attendanceRegister.exportLoading
  );

  // Validation error state: set of field keys that failed validation on last export attempt
  const [validationErrors, setValidationErrors] = useState<Set<string>>(
    new Set()
  );
  // Date range error message
  const [dateRangeError, setDateRangeError] = useState<string | null>(null);

  // Set default dates: 1st and last day of previous month
  useEffect(() => {
    dispatch(setFieldValue({ key: 'fromDate', value: dayjs().toISOString() }));
    dispatch(setFieldValue({ key: 'toDate', value: dayjs().toISOString() }));
  }, []);

  // Fetch options on mount
  useEffect(() => {
    dispatch(fetchSites(config));
    dispatch(fetchDepartments(config));
  }, [dispatch]);

  // Re-fetch employees when department selection changes
  const departmentValue = fields.department?.value as SelectionItem[] | null;
  useEffect(() => {
    const codes = (departmentValue ?? []).map((v) => v.code);
    console.log('fetchDepartments', codes);
    if (codes.length > 0) {
      dispatch(
        fetchEmployees({
          departmentcode: codes.length === 1 ? codes[0] : codes.join(','),
          config,
        })
      );
    }
  }, [JSON.stringify(departmentValue)]);

  // Build runtime options for each filter key
  const runtimeOptions: Record<string, any[]> = {
    site: options.sites,
    department: options.departments,
    employee: options.employees,
    recordType: options.recordTypes,
  };

  const hiddenCount = Object.values(fields).filter((f) => f.hidden).length;

  // Derived date values for cross-field validation in DatePicker
  // const fromDateValue = fields.fromDate?.value as Dayjs | null;
  // const toDateValue = fields.toDate?.value as Dayjs | null;
  const fromDateValue = fields.fromDate?.value as string | null;
  const toDateValue = fields.toDate?.value as string | null;

  // ── Date change handlers with validation ────────────────────────────────
  // const handleDateChange = (
  //   key: 'fromDate' | 'toDate',
  //   newVal: Dayjs | null
  // ) => {
  //   dispatch(setFieldValue({ key, value: newVal }));
  //   setDateRangeError(null);

  //   const from =
  //     key === 'fromDate' ? newVal : (fields.fromDate?.value as Dayjs | null);
  //   const to =
  //     key === 'toDate' ? newVal : (fields.toDate?.value as Dayjs | null);

  //   if (from && to && from.isValid() && to.isValid()) {
  //     if (to.isBefore(from)) {
  //       setDateRangeError('To Date cannot be before From Date.');
  //     } else if (to.diff(from, 'day') > 30) {
  //       setDateRangeError('Date range cannot exceed 31 days.');
  //     }
  //   }

  //   // Clear validation error for this field when user sets a value
  //   if (newVal && newVal.isValid()) {
  //     setValidationErrors((prev) => {
  //       const next = new Set(prev);
  //       next.delete(key);
  //       return next;
  //     });
  //   }
  // };

  const handleDateChange = (
    key: 'fromDate' | 'toDate',
    newVal: Dayjs | null
  ) => {
    // ✅ Store as ISO string instead of Dayjs object
    dispatch(
      setFieldValue({
        key,
        value: newVal?.isValid() ? newVal.toISOString() : null,
      })
    );

    setDateRangeError(null);

    // For validation, convert back to Dayjs
    const from =
      key === 'fromDate'
        ? newVal
        : typeof fields.fromDate?.value === 'string'
        ? dayjs(fields.fromDate.value)
        : null;
    const to =
      key === 'toDate'
        ? newVal
        : typeof fields.toDate?.value === 'string'
        ? dayjs(fields.toDate.value)
        : null;

    if (from && to && from.isValid() && to.isValid()) {
      if (to.isBefore(from)) {
        setDateRangeError('To Date cannot be before From Date.');
      } else if (to.diff(from, 'day') > 30) {
        setDateRangeError('Date range cannot exceed 31 days.');
      }
    }

    if (newVal && newVal.isValid()) {
      setValidationErrors((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  // ── Validate before export ──────────────────────────────────────────────
  const validate = (): boolean => {
    const errors = new Set<string>();

    // Check mandatory fields
    MANDATORY_KEYS.forEach((key) => {
      if (isMissingValue(fields[key]?.value)) {
        errors.add(key);
      }
    });

    // ✅ Convert ISO strings → Dayjs (matching how handleDateChange stores them)
    const fromRaw = fields.fromDate?.value;
    const toRaw = fields.toDate?.value;
    const from = typeof fromRaw === 'string' ? dayjs(fromRaw) : null;
    const to = typeof toRaw === 'string' ? dayjs(toRaw) : null;

    if (from && to && from.isValid() && to.isValid()) {
      if (to.isBefore(from)) {
        setDateRangeError('To Date cannot be before From Date.');
        errors.add('toDate');
      } else if (to.diff(from, 'day') > 30) {
        setDateRangeError('Date range cannot exceed 31 days.');
        errors.add('toDate');
      } else {
        setDateRangeError(null);
      }
    }

    setValidationErrors(errors);
    return errors.size === 0;
  };

  const handleExport = async (type: string) => {
    if (!validate()) return;

    dispatch(setExportLoading(type));
    const payload = buildReportPayload(fields, CAPTIONS);
    console.log(JSON.stringify(payload, null, 2));
    try {
      if (type === 'excel') {
        const response = await downloadAttendanceExcel(payload, '', config);
        console.log('excel', response);
      }
    } catch (error) {
      console.error('Error at export ', type);
    }
    await new Promise((r) => setTimeout(r, 1400));
    dispatch(setExportLoading(null));
  };

  // Reset: also reset validation state and restore defaults
  const handleReset = () => {
    dispatch(resetFields());
    setValidationErrors(new Set());
    setDateRangeError(null);
    // Re-apply default dates after reset
    setTimeout(() => {
      dispatch(
        setFieldValue({ key: 'fromDate', value: dayjs().toISOString() })
      );
      dispatch(setFieldValue({ key: 'toDate', value: dayjs().toISOString() }));
    }, 0);
  };

  const ACTION_BTNS = [
    // { type: 'pdf', label: 'PDF', Icon: PictureAsPdfIcon, color: '#c62828' },
    { type: 'excel', label: 'Excel', Icon: TableViewIcon, color: '#2e7d32' },
    // { type: 'mail', label: 'Mail', Icon: MailOutlineIcon, color: '#1565c0' },
    // { type: 'print', label: 'Print', Icon: PrintIcon, color: '#6a1b9a' },
  ] as const;

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        background: '#f3f6fd',
      }}
    >
      {/* AppBar */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: 'linear-gradient(90deg,#0d1b6e 0%,#1e3a8a 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <Toolbar
          sx={{
            minHeight: { xs: 52, sm: 60 },
            px: { xs: 1.5, sm: 2.5, md: 4 },
            gap: 1,
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ flexGrow: 1, minWidth: 0 }}
          >
            <AssessmentIcon
              sx={{
                color: '#90caf9',
                fontSize: { xs: 20, sm: 22 },
                flexShrink: 0,
              }}
            />
            <Typography
              sx={{
                color: '#fff',
                fontWeight: 700,
                fontSize: { xs: '0.88rem', sm: '1rem' },
                lineHeight: 1.2,
                whiteSpace: 'nowrap',
              }}
            >
              Attendance Register
            </Typography>
          </Stack>
          <Tooltip title="Reset all">
            <IconButton
              size="small"
              onClick={handleReset}
              sx={{ color: 'rgba(255,255,255,0.6)' }}
            >
              <RestartAltIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          <Stack direction="row" spacing={0.5}>
            {ACTION_BTNS.map(({ type, label, Icon, color }) => (
              <Tooltip key={type} title={label}>
                <span>
                  <IconButton
                    size="small"
                    disabled={exportLoading !== null}
                    onClick={() => handleExport(type)}
                    sx={{
                      background: alpha(color, 0.18),
                      color: '#fff',
                      borderRadius: 1.5,
                      p: 0.7,
                      '&:hover': { background: alpha(color, 0.35) },
                    }}
                  >
                    {exportLoading === type ? (
                      <Box
                        component="span"
                        sx={{
                          width: 14,
                          height: 14,
                          borderRadius: '50%',
                          border: '2px solid rgba(255,255,255,0.3)',
                          borderTopColor: '#fff',
                          animation: 'spin 0.8s linear infinite',
                          '@keyframes spin': {
                            to: { transform: 'rotate(360deg)' },
                          },
                          display: 'inline-block',
                        }}
                      />
                    ) : (
                      <Icon sx={{ fontSize: 18 }} />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
            ))}
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Body */}
      <Box
        sx={{
          flexGrow: 1,
          overflowY: 'auto',
          py: { xs: 0, sm: 3 },
          px: { xs: 0, sm: 2, md: 4 },
        }}
      >
        <Container maxWidth="xl" disableGutters={isMobile}>
          <Grid container spacing={{ xs: 0, sm: 2.5 }} alignItems="flex-start">
            <Grid item xs={12} md={12} lg={12}>
              <Box
                sx={{
                  background: '#fff',
                  borderRadius: { xs: 0, sm: 3 },
                  overflow: 'hidden',
                  border: {
                    xs: 'none',
                    sm: `1px solid ${alpha(theme.palette.primary.main, 0.13)}`,
                  },
                  boxShadow: {
                    xs: 'none',
                    sm: '0 4px 28px rgba(15,35,110,0.09)',
                  },
                }}
              >
                {/* Table header row */}
                <Box
                  sx={{
                    px: { xs: 1.5, sm: 2.5 },
                    py: 1,
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '32px 1fr',
                      sm: '32px minmax(140px,200px) 1fr',
                    },
                    alignItems: 'center',
                    gap: 1,
                    background: alpha(theme.palette.primary.main, 0.05),
                    borderBottom: `2px solid ${alpha(
                      theme.palette.primary.main,
                      0.1
                    )}`,
                  }}
                >
                  <Tooltip title="Toggle hide all fields in report">
                    <Checkbox
                      size="small"
                      checked={hiddenCount === filters.length}
                      indeterminate={
                        hiddenCount > 0 && hiddenCount < filters.length
                      }
                      onChange={() => dispatch(toggleAllHidden())}
                      sx={{ p: 0.3 }}
                    />
                  </Tooltip>
                  <Typography
                    sx={{
                      fontSize: '0.67rem',
                      fontWeight: 700,
                      color: 'text.primary',
                      letterSpacing: 0.9,
                    }}
                  >
                    HIDE IN REPORT / FIELD
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '0.67rem',
                      fontWeight: 700,
                      color: 'text.primary',
                      letterSpacing: 0.9,
                      display: { xs: 'none', sm: 'block' },
                    }}
                  >
                    VALUE
                  </Typography>
                </Box>

                {filters.map((f, idx) => (
                  <FilterRow
                    key={f.key}
                    caption={f.caption}
                    filterKey={f.key}
                    type={f.type}
                    options={runtimeOptions[f.key] ?? []}
                    hidden={fields[f.key]?.hidden ?? false}
                    value={fields[f.key]?.value ?? null}
                    onHide={(v) =>
                      dispatch(setFieldHidden({ key: f.key, hidden: v }))
                    }
                    onValue={(v) => {
                      if (f.key === 'fromDate' || f.key === 'toDate') {
                        handleDateChange(f.key as 'fromDate' | 'toDate', v);
                      } else {
                        dispatch(setFieldValue({ key: f.key, value: v }));
                        // Clear validation error when user sets a value
                        if (!isMissingValue(v)) {
                          setValidationErrors((prev) => {
                            const next = new Set(prev);
                            next.delete(f.key);
                            return next;
                          });
                        }
                      }
                    }}
                    isEven={idx % 2 === 0}
                    hasError={validationErrors.has(f.key)}
                    fromDateValue={fromDateValue}
                    toDateValue={toDateValue}
                  />
                ))}

                {/* Date range error banner */}
                {dateRangeError && (
                  <Box
                    sx={{
                      px: 2.5,
                      py: 1,
                      background: alpha(theme.palette.error.main, 0.08),
                      borderTop: `1px solid ${alpha(
                        theme.palette.error.main,
                        0.2
                      )}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.78rem',
                        color: 'error.main',
                        fontWeight: 600,
                      }}
                    >
                      ⚠ {dateRangeError}
                    </Typography>
                  </Box>
                )}

                {/* Validation summary banner */}
                {validationErrors.size > 0 && (
                  <Box
                    sx={{
                      px: 2.5,
                      py: 1,
                      background: alpha(theme.palette.error.main, 0.06),
                      borderTop: `1px solid ${alpha(
                        theme.palette.error.main,
                        0.15
                      )}`,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.78rem',
                        color: 'error.main',
                        fontWeight: 600,
                      }}
                    >
                      Please fill in the required fields marked with *
                    </Typography>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default AttendanceRegisterInner;
