import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Box,
  Typography,
  Checkbox,
  TextField,
  MenuItem,
  Select,
  FormControl,
  OutlinedInput,
  Chip,
  IconButton,
  Tooltip,
  Button,
  Stack,
  Collapse,
  alpha,
  useTheme,
  useMediaQuery,
  AppBar,
  Toolbar,
  Container,
  Grid,
  Paper,
  InputAdornment,
  Popper,
  ClickAwayListener,
  Fade,
} from '@mui/material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';
import TableViewIcon from '@mui/icons-material/TableView';
import MailOutlineIcon from '@mui/icons-material/MailOutline';
import PrintIcon from '@mui/icons-material/Print';
import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import AssessmentIcon from '@mui/icons-material/Assessment';
import SearchIcon from '@mui/icons-material/Search';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import CloseIcon from '@mui/icons-material/Close';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CheckBoxIcon from '@mui/icons-material/CheckBox';
import dayjs from 'dayjs';

// ─── Types ────────────────────────────────────────────────────────────────────

type FieldType = 'date' | 'text' | 'select' | 'multiselect' | 'multicolumn';

// A row in a multi-column option list
export interface MultiColOption {
  id: string; // unique key, sent to API
  label: string; // display name shown after selection
  code?: string; // Code / ID column
  category?: string; // Category / Group column
  [key: string]: any;
}

// Column definition for multi-column dropdown
export interface MultiColDef {
  field: keyof MultiColOption;
  header: string;
  width?: number | string; // px or flex fraction
}

interface FilterField {
  key: string;
  label: string;
  type: FieldType;
  // simple select / old multiselect
  options?: string[];
  // new multi-column
  colDefs?: MultiColDef[];
  colOptions?: MultiColOption[];
  defaultValue?: any;
  section?: string;
}

interface FilterState {
  hidden: boolean;
  value: any; // string | string[] | MultiColOption["id"][]
}

// ─── Multi-column sample data ─────────────────────────────────────────────────

const DIST_OPTIONS: MultiColOption[] = [
  {
    id: 'D01',
    code: 'D01',
    label: 'Alpha Distributors',
    category: 'Wholesale',
  },
  { id: 'D02', code: 'D02', label: 'Beta Traders', category: 'Retail' },
  { id: 'D03', code: 'D03', label: 'Gamma Supplies', category: 'Wholesale' },
  { id: 'D04', code: 'D04', label: 'Delta Merchants', category: 'B2B' },
  { id: 'D05', code: 'D05', label: 'Epsilon Corp', category: 'B2B' },
  { id: 'D06', code: 'D06', label: 'Zeta Retailers', category: 'Retail' },
];

const CONSIGNEE_OPTIONS: MultiColOption[] = [
  { id: 'C01', code: 'C01', label: 'Northern Hub', category: 'Logistics' },
  { id: 'C02', code: 'C02', label: 'Southern Depot', category: 'Logistics' },
  { id: 'C03', code: 'C03', label: 'Eastern Yard', category: 'Warehouse' },
  { id: 'C04', code: 'C04', label: 'Western Store', category: 'Warehouse' },
  { id: 'C05', code: 'C05', label: 'Central Hub', category: 'Logistics' },
];

const ITEM_CAT_OPTIONS: MultiColOption[] = [
  { id: 'IC01', code: 'IC01', label: 'Electronics', category: 'Tech' },
  { id: 'IC02', code: 'IC02', label: 'Furniture', category: 'Home' },
  { id: 'IC03', code: 'IC03', label: 'Clothing', category: 'Apparel' },
  { id: 'IC04', code: 'IC04', label: 'Food', category: 'FMCG' },
  { id: 'IC05', code: 'IC05', label: 'Stationery', category: 'Office' },
  { id: 'IC06', code: 'IC06', label: 'Hardware', category: 'Industrial' },
];

const ITEM_GRP_OPTIONS: MultiColOption[] = [
  { id: 'IG01', code: 'IG01', label: 'Group A — Premium', category: 'Tier 1' },
  { id: 'IG02', code: 'IG02', label: 'Group B — Standard', category: 'Tier 2' },
  { id: 'IG03', code: 'IG03', label: 'Group C — Economy', category: 'Tier 3' },
  {
    id: 'IG04',
    code: 'IG04',
    label: 'Group D — Clearance',
    category: 'Tier 3',
  },
];

const MULTI_COL_DEFS: MultiColDef[] = [
  { field: 'code', header: 'Code', width: 72 },
  { field: 'label', header: 'Name', width: '1fr' },
  { field: 'category', header: 'Category', width: 100 },
];

// ─── Filter Config ────────────────────────────────────────────────────────────

const FILTER_FIELDS: FilterField[] = [
  {
    key: 'fromDate',
    label: 'From Date',
    type: 'date',
    defaultValue: dayjs('2026-04-01'),
    section: 'Date Range',
  },
  {
    key: 'toDate',
    label: 'To Date',
    type: 'date',
    defaultValue: dayjs('2026-03-12'),
    section: 'Date Range',
  },
  {
    key: 'site',
    label: 'Site',
    type: 'select',
    options: ['Head office [DDP]', 'Branch A', 'Branch B', 'Warehouse C'],
    defaultValue: 'Head office [DDP]',
    section: 'Location',
  },
  {
    key: 'deliveryTo',
    label: 'Delivery To',
    type: 'text',
    section: 'Location',
  },
  { key: 'toPlace', label: 'To Place', type: 'text', section: 'Location' },
  {
    key: 'invoiceNo',
    label: 'Invoice No',
    type: 'text',
    section: 'Party & Invoice',
  },
  {
    key: 'partyName',
    label: 'Party Name',
    type: 'text',
    section: 'Party & Invoice',
  },
  {
    key: 'distributor',
    label: 'Distributor',
    type: 'multicolumn',
    colDefs: MULTI_COL_DEFS,
    colOptions: DIST_OPTIONS,
    section: 'Party & Invoice',
  },
  {
    key: 'consignee',
    label: 'Consignee',
    type: 'multicolumn',
    colDefs: MULTI_COL_DEFS,
    colOptions: CONSIGNEE_OPTIONS,
    section: 'Party & Invoice',
  },
  { key: 'hsn', label: 'HSN', type: 'text', section: 'Items' },
  {
    key: 'itemCategory',
    label: 'Item Category',
    type: 'multicolumn',
    colDefs: MULTI_COL_DEFS,
    colOptions: ITEM_CAT_OPTIONS,
    section: 'Items',
  },
  {
    key: 'itemGroup',
    label: 'Item Group',
    type: 'multicolumn',
    colDefs: MULTI_COL_DEFS,
    colOptions: ITEM_GRP_OPTIONS,
    section: 'Items',
  },
  { key: 'itemName', label: 'Item Name', type: 'text', section: 'Items' },
  {
    key: 'transporter',
    label: 'Transporter',
    type: 'select',
    options: ['BlueDart', 'DTDC', 'FedEx', 'DHL'],
    section: 'Transport',
  },
  {
    key: 'transporterMode',
    label: 'Transporter Mode',
    type: 'select',
    options: ['Road', 'Air', 'Sea', 'Rail'],
    section: 'Transport',
  },
  {
    key: 'gateEntryNo',
    label: 'Gate Entry No.',
    type: 'text',
    section: 'Transport',
  },
  {
    key: 'recordType',
    label: 'Record Type',
    type: 'select',
    options: ['Approved', 'Pending', 'Rejected', 'Draft'],
    defaultValue: 'Approved',
    section: 'Settings',
  },
  { key: 'policyNo', label: 'Policy No.', type: 'text', section: 'Settings' },
  {
    key: 'showServices',
    label: 'Show Services',
    type: 'select',
    options: ['Yes', 'No'],
    defaultValue: 'No',
    section: 'Settings',
  },
  {
    key: 'eWayBillRequired',
    label: 'E-Way Bill Required',
    type: 'select',
    options: ['Yes', 'No'],
    section: 'Settings',
  },
  {
    key: 'groupByFirst',
    label: 'Group By (First)',
    type: 'select',
    options: ['Party', 'Item', 'Date', 'Site'],
    section: 'Settings',
  },
  {
    key: 'groupBySecond',
    label: 'Group By (Second)',
    type: 'select',
    options: ['Party', 'Item', 'Date', 'Site'],
    section: 'Settings',
  },
];

const SECTIONS = Array.from(new Set(FILTER_FIELDS.map((f) => f.section!)));

const initFilters = (): Record<string, FilterState> => {
  const s: Record<string, FilterState> = {};
  FILTER_FIELDS.forEach((f) => {
    s[f.key] = {
      hidden: false,
      value:
        f.defaultValue ??
        (f.type === 'multiselect' || f.type === 'multicolumn' ? [] : ''),
    };
  });
  return s;
};

// ─── MultiColumnSelect ────────────────────────────────────────────────────────
// Reusable component: shows a trigger chip-box; on click opens a Popper with
// a searchable, multi-column checkbox table.

interface MultiColumnSelectProps {
  colDefs: MultiColDef[];
  options: MultiColOption[];
  value: string[]; // array of selected ids
  onChange: (ids: string[]) => void;
  disabled?: boolean;
  placeholder?: string;
}

const MultiColumnSelect: React.FC<MultiColumnSelectProps> = ({
  colDefs,
  options,
  value,
  onChange,
  disabled,
  placeholder = 'Select…',
}) => {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const anchorRef = useRef<HTMLDivElement>(null);

  const filtered = options.filter((o) =>
    Object.values(o).some((v) =>
      String(v).toLowerCase().includes(search.toLowerCase())
    )
  );

  const isSelected = (id: string) => value.includes(id);
  const allFiltered = filtered.every((o) => isSelected(o.id));
  const someFiltered = filtered.some((o) => isSelected(o.id)) && !allFiltered;

  const toggle = (id: string) => {
    onChange(isSelected(id) ? value.filter((v) => v !== id) : [...value, id]);
  };

  const toggleAll = () => {
    if (allFiltered) {
      onChange(value.filter((id) => !filtered.find((o) => o.id === id)));
    } else {
      const toAdd = filtered
        .map((o) => o.id)
        .filter((id) => !value.includes(id));
      onChange([...value, ...toAdd]);
    }
  };

  const clearAll = (e: React.MouseEvent) => {
    e.stopPropagation();
    onChange([]);
  };

  const selectedLabels = value
    .map((id) => options.find((o) => o.id === id)?.label)
    .filter(Boolean) as string[];

  // Build grid-template-columns from colDefs
  const gridCols = colDefs
    .map((c) =>
      typeof c.width === 'number' ? `${c.width}px` : c.width ?? '1fr'
    )
    .join(' ');

  // Close on Escape
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, []);

  return (
    <ClickAwayListener
      onClickAway={() => {
        setOpen(false);
        setSearch('');
      }}
    >
      <Box sx={{ position: 'relative', width: '100%' }}>
        {/* ── Trigger ── */}
        <Box
          ref={anchorRef}
          onClick={() => !disabled && setOpen((p) => !p)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 0.4,
            minHeight: 34,
            px: 1,
            py: 0.4,
            border: `1px solid`,
            borderColor: open
              ? theme.palette.primary.main
              : alpha('#000', disabled ? 0.12 : 0.23),
            borderRadius: 1.5,
            cursor: disabled ? 'not-allowed' : 'pointer',
            background: disabled ? alpha('#000', 0.04) : '#fff',
            transition: 'border-color 0.15s',
            boxShadow: open
              ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.15)}`
              : 'none',
            '&:hover': !disabled
              ? { borderColor: theme.palette.primary.main }
              : {},
            position: 'relative',
          }}
        >
          {selectedLabels.length === 0 ? (
            <Typography
              sx={{
                fontSize: '0.78rem',
                color: '#bbb',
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

          {/* Trailing icons */}
          <Box
            sx={{
              ml: 'auto',
              display: 'flex',
              alignItems: 'center',
              pl: 0.5,
              flexShrink: 0,
            }}
          >
            {value.length > 0 && !disabled && (
              <IconButton size="small" onClick={clearAll} sx={{ p: 0.2 }}>
                <CloseIcon sx={{ fontSize: 13, color: 'text.secondary' }} />
              </IconButton>
            )}
            <KeyboardArrowDownIcon
              sx={{
                fontSize: 18,
                color: 'text.secondary',
                transition: 'transform 0.2s',
                transform: open ? 'rotate(180deg)' : 'none',
              }}
            />
          </Box>
        </Box>

        {/* ── Dropdown Popper ── */}
        <Popper
          open={open}
          anchorEl={anchorRef.current}
          placement="bottom-start"
          transition
          style={{
            zIndex: 1400,
            width: anchorRef.current?.offsetWidth
              ? Math.max(anchorRef.current.offsetWidth, 420)
              : 420,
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
                {/* Search bar */}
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
                            sx={{ fontSize: 16, color: 'text.secondary' }}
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
                    gridTemplateColumns: `28px ${gridCols}`,
                    px: 1,
                    py: 0.6,
                    borderBottom: `2px solid ${alpha(
                      theme.palette.primary.main,
                      0.1
                    )}`,
                    background: alpha(theme.palette.primary.main, 0.05),
                    gap: 1,
                  }}
                >
                  {/* Select-all checkbox */}
                  <Checkbox
                    size="small"
                    checked={allFiltered && filtered.length > 0}
                    indeterminate={someFiltered}
                    onChange={toggleAll}
                    sx={{ p: 0.3 }}
                  />
                  {colDefs.map((col) => (
                    <Typography
                      key={String(col.field)}
                      sx={{
                        fontSize: '0.65rem',
                        fontWeight: 700,
                        color: 'primary.main',
                        letterSpacing: 0.8,
                        textTransform: 'uppercase',
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {col.header}
                    </Typography>
                  ))}
                </Box>

                {/* Rows */}
                <Box sx={{ maxHeight: 260, overflowY: 'auto' }}>
                  {filtered.length === 0 ? (
                    <Box sx={{ py: 3, textAlign: 'center' }}>
                      <Typography
                        sx={{ fontSize: '0.78rem', color: 'text.secondary' }}
                      >
                        No results found
                      </Typography>
                    </Box>
                  ) : (
                    filtered.map((opt, idx) => {
                      const sel = isSelected(opt.id);
                      return (
                        <Box
                          key={opt.id}
                          onClick={() => toggle(opt.id)}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: `28px ${gridCols}`,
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
                          <Checkbox
                            size="small"
                            checked={sel}
                            onChange={() => toggle(opt.id)}
                            onClick={(e) => e.stopPropagation()}
                            icon={
                              <CheckBoxOutlineBlankIcon sx={{ fontSize: 16 }} />
                            }
                            checkedIcon={<CheckBoxIcon sx={{ fontSize: 16 }} />}
                            sx={{
                              p: 0.2,
                              color: sel ? 'primary.main' : alpha('#000', 0.3),
                            }}
                          />
                          {colDefs.map((col) => (
                            <Typography
                              key={String(col.field)}
                              sx={{
                                fontSize: '0.79rem',
                                fontWeight:
                                  col.field === 'label'
                                    ? sel
                                      ? 600
                                      : 400
                                    : 400,
                                color: sel ? 'primary.dark' : 'text.primary',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                                whiteSpace: 'nowrap',
                              }}
                            >
                              {col.field === 'code' ? (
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
                                  {opt[col.field]}
                                </Box>
                              ) : col.field === 'category' ? (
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
                                  {opt[col.field]}
                                </Box>
                              ) : (
                                opt[col.field]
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
                    sx={{ fontSize: '0.7rem', color: 'text.secondary' }}
                  >
                    {value.length > 0 ? (
                      <>
                        <b style={{ color: theme.palette.primary.main }}>
                          {value.length}
                        </b>{' '}
                        selected of {options.length}
                      </>
                    ) : (
                      `${options.length} available`
                    )}
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    {value.length > 0 && (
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

const FieldInput: React.FC<{
  field: FilterField;
  value: any;
  onChange: (v: any) => void;
  disabled?: boolean;
}> = ({ field, value, onChange, disabled }) => {
  const theme = useTheme();
  const sx = {
    '& .MuiOutlinedInput-root': {
      fontSize: '0.82rem',
      background: disabled ? alpha('#000', 0.04) : '#fff',
      borderRadius: 1.5,
    },
  };

  if (field.type === 'date') {
    return (
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <DatePicker
          value={value || null}
          onChange={onChange}
          disabled={disabled}
          format="DD-MMM-YYYY"
          slotProps={{ textField: { size: 'small', fullWidth: true, sx } }}
        />
      </LocalizationProvider>
    );
  }

  if (field.type === 'multicolumn') {
    return (
      <MultiColumnSelect
        colDefs={field.colDefs!}
        options={field.colOptions!}
        value={value || []}
        onChange={onChange}
        disabled={disabled}
        placeholder="Select…"
      />
    );
  }

  if (field.type === 'multiselect') {
    return (
      <FormControl fullWidth size="small" disabled={disabled} sx={sx}>
        <Select
          multiple
          value={value || []}
          onChange={(e) => onChange(e.target.value)}
          input={<OutlinedInput />}
          renderValue={(sel: string[]) =>
            sel.length === 0 ? (
              <em style={{ color: '#bbb', fontSize: '0.78rem' }}>Select…</em>
            ) : (
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.4 }}>
                {sel.map((v) => (
                  <Chip
                    key={v}
                    label={v}
                    size="small"
                    sx={{
                      fontSize: '0.68rem',
                      height: 20,
                      background: alpha(theme.palette.primary.main, 0.1),
                      color: 'primary.dark',
                    }}
                  />
                ))}
              </Box>
            )
          }
          MenuProps={{
            PaperProps: { sx: { maxHeight: 220, borderRadius: 2 } },
          }}
        >
          {field.options?.map((opt) => (
            <MenuItem
              key={opt}
              value={opt}
              sx={{ fontSize: '0.82rem', py: 0.5 }}
            >
              <Checkbox
                size="small"
                checked={(value || []).includes(opt)}
                sx={{ p: 0.5 }}
              />
              {opt}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  if (field.type === 'select') {
    return (
      <FormControl fullWidth size="small" disabled={disabled} sx={sx}>
        <Select
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          displayEmpty
          renderValue={(v) =>
            v ? (
              String(v)
            ) : (
              <em style={{ color: '#bbb', fontSize: '0.78rem' }}>Select…</em>
            )
          }
        >
          <MenuItem value="" sx={{ fontSize: '0.82rem' }}>
            <em>None</em>
          </MenuItem>
          {field.options?.map((opt) => (
            <MenuItem
              key={opt}
              value={opt}
              sx={{ fontSize: '0.82rem', py: 0.5 }}
            >
              {opt}
            </MenuItem>
          ))}
        </Select>
      </FormControl>
    );
  }

  return (
    <TextField
      size="small"
      fullWidth
      value={value || ''}
      onChange={(e) => onChange(e.target.value)}
      disabled={disabled}
      placeholder="Enter value…"
      sx={sx}
    />
  );
};

// ─── FilterRow ────────────────────────────────────────────────────────────────

const FilterRow: React.FC<{
  field: FilterField;
  state: FilterState;
  onHide: (v: boolean) => void;
  onValue: (v: any) => void;
  isEven: boolean;
}> = ({ field, state, onHide, onValue, isEven }) => {
  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down('sm'));

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: isSm
          ? '32px 1fr'
          : '32px minmax(150px, 210px) 1fr',
        gridTemplateRows: isSm ? 'auto auto' : undefined,
        alignItems: 'center',
        gap: { xs: 0.5, sm: 1 },
        px: { xs: 1.5, sm: 2.5 },
        py: { xs: 0.8, sm: 0.7 },
        background: state.hidden
          ? alpha('#ff5252', 0.04)
          : isEven
          ? '#fff'
          : alpha(theme.palette.primary.main, 0.018),
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
        transition: 'background 0.15s',
        '&:hover': { background: alpha(theme.palette.primary.main, 0.04) },
      }}
    >
      <Tooltip
        title={state.hidden ? 'Show in report' : 'Hide in report'}
        placement="right"
      >
        <Checkbox
          size="small"
          checked={state.hidden}
          onChange={(e) => onHide(e.target.checked)}
          sx={{
            p: 0.3,
            color: state.hidden ? 'error.main' : alpha('#000', 0.28),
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
        {state.hidden && (
          <VisibilityOffIcon
            sx={{ fontSize: 13, color: 'error.light', flexShrink: 0 }}
          />
        )}
        <Typography
          sx={{
            fontSize: { xs: '0.8rem', sm: '0.82rem' },
            color: state.hidden ? 'text.disabled' : 'text.primary',
            fontWeight:
              (field.type === 'multicolumn' &&
                Array.isArray(state.value) &&
                state.value.length > 0 &&
                !state.hidden) ||
              (field.type !== 'multicolumn' && state.value && !state.hidden)
                ? 600
                : 400,
            textDecoration: state.hidden ? 'line-through' : 'none',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {field.label}
        </Typography>
        {/* badge for multicolumn */}
        {field.type === 'multicolumn' &&
          Array.isArray(state.value) &&
          state.value.length > 0 &&
          !state.hidden && (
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
                {state.value.length}
              </Typography>
            </Box>
          )}
      </Stack>

      <Box sx={isSm ? { gridColumn: '2/3', pb: 0.5 } : {}}>
        <FieldInput
          field={field}
          value={state.value}
          onChange={onValue}
          disabled={state.hidden}
        />
      </Box>
    </Box>
  );
};

// ─── SectionBlock ─────────────────────────────────────────────────────────────

const SectionBlock: React.FC<{
  title: string;
  fields: FilterField[];
  filters: Record<string, FilterState>;
  onHide: (k: string, v: boolean) => void;
  onValue: (k: string, v: any) => void;
}> = ({ title, fields, filters, onHide, onValue }) => {
  const theme = useTheme();
  const [open, setOpen] = useState(true);
  return (
    <Box>
      <Box
        onClick={() => setOpen((p) => !p)}
        sx={{
          px: { xs: 1.5, sm: 2.5 },
          py: 0.8,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          background: alpha(theme.palette.primary.main, 0.07),
          borderBottom: `1px solid ${alpha(theme.palette.primary.main, 0.12)}`,
          cursor: 'pointer',
          userSelect: 'none',
          '&:hover': { background: alpha(theme.palette.primary.main, 0.11) },
        }}
      >
        <Typography
          sx={{
            fontSize: '0.69rem',
            fontWeight: 700,
            color: 'primary.main',
            letterSpacing: 1,
            textTransform: 'uppercase',
          }}
        >
          {title}
        </Typography>
        <Typography sx={{ fontSize: '0.65rem', color: 'text.secondary' }}>
          {open ? '▲' : '▼'}
        </Typography>
      </Box>
      <Collapse in={open}>
        {fields.map((field, idx) => (
          <FilterRow
            key={field.key}
            field={field}
            state={filters[field.key]}
            onHide={(v) => onHide(field.key, v)}
            onValue={(v) => onValue(field.key, v)}
            isEven={idx % 2 === 0}
          />
        ))}
      </Collapse>
    </Box>
  );
};

// ─── Main Page ────────────────────────────────────────────────────────────────

const ReportFilterPage: React.FC = () => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));

  const [filters, setFilters] =
    useState<Record<string, FilterState>>(initFilters);
  const [loading, setLoading] = useState<string | null>(null);

  const hiddenCount = Object.values(filters).filter((f) => f.hidden).length;
  const activeCount = Object.values(filters).filter(
    (f) =>
      !f.hidden &&
      f.value !== '' &&
      !(Array.isArray(f.value) && f.value.length === 0)
  ).length;

  const updateHidden = (key: string, hidden: boolean) =>
    setFilters((p) => ({ ...p, [key]: { ...p[key], hidden } }));
  const updateValue = (key: string, value: any) =>
    setFilters((p) => ({ ...p, [key]: { ...p[key], value } }));

  const toggleAll = () => {
    const allHidden = Object.values(filters).every((f) => f.hidden);
    setFilters((p) => {
      const n = { ...p };
      Object.keys(n).forEach((k) => {
        n[k] = { ...n[k], hidden: !allHidden };
      });
      return n;
    });
  };

  const buildPayload = () => {
    const payload: Record<string, any> = {};
    FILTER_FIELDS.forEach((f) => {
      const s = filters[f.key];
      payload[f.key] = { value: s.value, hide: s.hidden ? 0 : 1 };
    });
    return payload;
  };

  const handleExport = async (type: string) => {
    setLoading(type);
    // console.log(`[${type.toUpperCase()}]`, buildPayload());
    await new Promise((r) => setTimeout(r, 1400));
    setLoading(null);
  };

  const ACTION_BTNS = [
    { type: 'pdf', label: 'PDF', Icon: PictureAsPdfIcon, color: '#c62828' },
    { type: 'excel', label: 'Excel', Icon: TableViewIcon, color: '#2e7d32' },
    { type: 'mail', label: 'Mail', Icon: MailOutlineIcon, color: '#1565c0' },
    { type: 'print', label: 'Print', Icon: PrintIcon, color: '#6a1b9a' },
  ] as const;

  const ExportBtn = ({
    type,
    label,
    Icon,
    color,
    full = false,
  }: {
    type: string;
    label: string;
    Icon: any;
    color: string;
    full?: boolean;
  }) => (
    <Tooltip title={`Export as ${label}`}>
      <span>
        <Button
          variant="contained"
          fullWidth={full}
          size={isMobile ? 'medium' : 'small'}
          startIcon={
            loading === type ? (
              <Box
                component="span"
                sx={{
                  width: 13,
                  height: 13,
                  borderRadius: '50%',
                  border: '2px solid rgba(255,255,255,0.3)',
                  borderTopColor: '#fff',
                  animation: 'spin 0.8s linear infinite',
                  '@keyframes spin': { to: { transform: 'rotate(360deg)' } },
                  display: 'inline-block',
                }}
              />
            ) : (
              <Icon
                sx={{ fontSize: full ? '18px !important' : '15px !important' }}
              />
            )
          }
          onClick={() => handleExport(type)}
          disabled={loading !== null}
          sx={{
            background: color,
            textTransform: 'none',
            fontWeight: 700,
            fontSize: full ? '0.85rem' : '0.75rem',
            py: full ? 1.1 : 0.6,
            px: full ? 1.5 : 1.2,
            borderRadius: 2,
            boxShadow: `0 3px 10px ${alpha(color, 0.35)}`,
            '&:hover': { background: color, filter: 'brightness(1.09)' },
            '&:disabled': { opacity: 0.55 },
          }}
        >
          {label}
        </Button>
      </span>
    </Tooltip>
  );

  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        background: '#f3f6fd',
      }}
    >
      {/* ── AppBar ── */}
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
          <IconButton
            size="small"
            sx={{ color: 'rgba(255,255,255,0.65)', mr: 0.5 }}
          >
            <ArrowBackIcon fontSize="small" />
          </IconButton>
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
            <Box sx={{ minWidth: 0 }}>
              <Typography
                sx={{
                  color: '#fff',
                  fontWeight: 700,
                  fontSize: { xs: '0.88rem', sm: '1rem' },
                  lineHeight: 1.2,
                  whiteSpace: 'nowrap',
                }}
              >
                Report Configuration
              </Typography>
              {!isMobile && (
                <Typography
                  sx={{ color: 'rgba(255,255,255,0.45)', fontSize: '0.68rem' }}
                >
                  Configure filters · export to PDF, Excel, or Mail
                </Typography>
              )}
            </Box>
          </Stack>
          {!isMobile && (
            <Stack direction="row" spacing={1} sx={{ mr: 1, flexShrink: 0 }}>
              <Chip
                label={`${activeCount} active`}
                size="small"
                sx={{
                  background: alpha('#4caf50', 0.22),
                  color: '#a5d6a7',
                  fontSize: '0.68rem',
                  height: 22,
                }}
              />
              {hiddenCount > 0 && (
                <Chip
                  icon={
                    <VisibilityOffIcon
                      sx={{
                        fontSize: '11px !important',
                        color: '#ef9a9a !important',
                      }}
                    />
                  }
                  label={`${hiddenCount} hidden`}
                  size="small"
                  sx={{
                    background: alpha('#f44336', 0.2),
                    color: '#ef9a9a',
                    fontSize: '0.68rem',
                    height: 22,
                  }}
                />
              )}
            </Stack>
          )}
          <Tooltip title="Reset all">
            <IconButton
              size="small"
              onClick={() => setFilters(initFilters())}
              sx={{ color: 'rgba(255,255,255,0.6)' }}
            >
              <RestartAltIcon fontSize="small" />
            </IconButton>
          </Tooltip>
          {isMobile && (
            <Stack direction="row" spacing={0.5}>
              {ACTION_BTNS.map(({ type, label, Icon, color }) => (
                <Tooltip key={type} title={label}>
                  <span>
                    <IconButton
                      size="small"
                      disabled={loading !== null}
                      onClick={() => handleExport(type)}
                      sx={{
                        background: alpha(color, 0.18),
                        color: '#fff',
                        borderRadius: 1.5,
                        p: 0.7,
                        '&:hover': { background: alpha(color, 0.35) },
                      }}
                    >
                      {loading === type ? (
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
          )}
        </Toolbar>
      </AppBar>

      {/* ── Body ── */}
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
            {/* Filters */}
            <Grid item xs={12} md={8} lg={8.5}>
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
                {/* Column header */}
                <Box
                  sx={{
                    px: { xs: 1.5, sm: 2.5 },
                    py: 1,
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '32px 1fr',
                      sm: '32px minmax(150px,210px) 1fr',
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
                  <Tooltip title="Toggle hide all">
                    <Checkbox
                      size="small"
                      onChange={toggleAll}
                      checked={hiddenCount === FILTER_FIELDS.length}
                      indeterminate={
                        hiddenCount > 0 && hiddenCount < FILTER_FIELDS.length
                      }
                      sx={{ p: 0.3 }}
                    />
                  </Tooltip>
                  <Typography
                    sx={{
                      fontSize: '0.67rem',
                      fontWeight: 700,
                      color: 'text.secondary',
                      letterSpacing: 0.9,
                    }}
                  >
                    HIDE / FIELD NAME
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '0.67rem',
                      fontWeight: 700,
                      color: 'text.secondary',
                      letterSpacing: 0.9,
                      display: { xs: 'none', sm: 'block' },
                    }}
                  >
                    VALUE
                  </Typography>
                </Box>

                {SECTIONS.map((section) => (
                  <SectionBlock
                    key={section}
                    title={section}
                    fields={FILTER_FIELDS.filter((f) => f.section === section)}
                    filters={filters}
                    onHide={updateHidden}
                    onValue={updateValue}
                  />
                ))}
              </Box>
            </Grid>

            {/* Sidebar */}
            <Grid
              item
              xs={12}
              md={4}
              lg={3.5}
              sx={{ display: { xs: 'none', md: 'block' } }}
            >
              <Box sx={{ position: 'sticky', top: 16 }}>
                {/* Export */}
                <Box
                  sx={{
                    background: '#fff',
                    borderRadius: 3,
                    overflow: 'hidden',
                    mb: 2,
                    border: `1px solid ${alpha(
                      theme.palette.primary.main,
                      0.13
                    )}`,
                    boxShadow: '0 4px 28px rgba(15,35,110,0.09)',
                  }}
                >
                  <Box
                    sx={{
                      px: 2.5,
                      py: 1.5,
                      background: 'linear-gradient(100deg,#0d1b6e,#1e3a8a)',
                    }}
                  >
                    <Typography
                      sx={{
                        color: '#fff',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                      }}
                    >
                      Export Report
                    </Typography>
                    <Typography
                      sx={{
                        color: 'rgba(255,255,255,0.45)',
                        fontSize: '0.68rem',
                        mt: 0.2,
                      }}
                    >
                      Choose your output format
                    </Typography>
                  </Box>
                  <Box
                    sx={{
                      p: 2,
                      display: 'grid',
                      gridTemplateColumns: '1fr 1fr',
                      gap: 1.5,
                    }}
                  >
                    {ACTION_BTNS.map(({ type, label, Icon, color }) => (
                      <ExportBtn
                        key={type}
                        type={type}
                        label={label}
                        Icon={Icon}
                        color={color}
                        full
                      />
                    ))}
                  </Box>
                </Box>
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>

      {/* ── Tablet bottom bar ── */}
      {/* <Box
        sx={{
          display: { xs: 'none', sm: 'flex', md: 'none' },
          position: 'sticky',
          bottom: 0,
          zIndex: 10,
          background: '#fff',
          borderTop: `1px solid ${alpha(theme.palette.divider, 0.7)}`,
          px: 2.5,
          py: 1.2,
          justifyContent: 'space-between',
          alignItems: 'center',
          boxShadow: '0 -4px 20px rgba(0,0,0,0.08)',
          gap: 1,
        }}
      >
        <Typography
          sx={{ fontSize: '0.78rem', color: 'text.secondary', flexShrink: 0 }}
        >
          {hiddenCount > 0 ? `${hiddenCount} hidden · ` : ''}
          {activeCount} active
        </Typography>
        <Stack direction="row" spacing={1}>
          {ACTION_BTNS.map(({ type, label, Icon, color }) => (
            <ExportBtn
              key={type}
              type={type}
              label={label}
              Icon={Icon}
              color={color}
            />
          ))}
        </Stack>
      </Box> */}
    </Box>
  );
};

export default ReportFilterPage;
