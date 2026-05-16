import React, { useEffect, useState } from 'react';
import {
  Box,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Tooltip,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Chip,
  Stack,
  Avatar,
  Collapse,
} from '@mui/material';
import {
  EditNote as EditNoteIcon,
  KeyboardArrowDown as KeyboardArrowDownIcon,
  KeyboardArrowUp as KeyboardArrowUpIcon,
  InfoOutlined as InfoOutlinedIcon,
  TrendingUp,
  TrendingDown,
  AccountBalanceWallet,
} from '@mui/icons-material';
import {
  SalaryListItem,
  LoanInstallment,
} from '../../../services/SalaryProcessApis/api';

// ─────────────────────────────────────────────────────────────────────────────
// Types
// ─────────────────────────────────────────────────────────────────────────────

interface EditableField {
  field: keyof SalaryListItem;
  label: string;
  currentValue: string;
}

interface SalaryTableProps {
  salaryData: { salaryList: SalaryListItem[] };
  otherAllowCaptions?: Record<string, string>;
  otherDedCaptions?: Record<string, string>;
  onUpdateSalaryItem?: (
    employeecode: string,
    updates: Partial<SalaryListItem>
  ) => void;
  isDisabled : boolean
}

// ─────────────────────────────────────────────────────────────────────────────
// Row definitions
// ─────────────────────────────────────────────────────────────────────────────

interface RowDef {
  label: string;
  masterField?: keyof SalaryListItem;
  lopField?: keyof SalaryListItem;
  /** keyof SalaryListItem OR the virtual key '__loanTotal' */
  actualField?: string;
  editableField?: keyof SalaryListItem;
  isSeparator?: boolean;
  isTotal?: boolean;
  isBold?: boolean;
}

const SALARY_ROWS: RowDef[] = [
  {
    label: 'Basic Pay',
    masterField: 'mastbasicpay',
    lopField: 'dedbasicpay',
    actualField: 'basicpay',
  },
  {
    label: 'AGP',
    masterField: 'mastagp',
    lopField: 'dedagp',
    actualField: 'agp',
  },
  {
    label: 'Basic DA Merger',
    masterField: 'mastbasicdamerger',
    lopField: 'dedbasicdamerger',
    actualField: 'basicdamerger',
  },
  {
    label: 'Effective Basic',
    masterField: 'masteffectivebasic',
    lopField: 'dedeffectivebasic',
    actualField: 'effectivebasic',
    isBold: true,
  },
  {
    label: 'Dearness Allowance (DA)',
    masterField: 'mastdaamt',
    lopField: 'deddaamt',
    actualField: 'daamt',
  },
  {
    label: 'House Rent Allowance (HRA)',
    masterField: 'masthraamt',
    lopField: 'dedhraamt',
    actualField: 'hraamt',
  },
  {
    label: 'Conveyance Allowance',
    masterField: 'mastconveyanceallowamt',
    lopField: 'dedconveyanceallowamt',
    actualField: 'conveyanceallowamt',
  },
  {
    label: 'Medical Allowance',
    masterField: 'mastmedicalallowamt',
    lopField: 'dedmedicalallowamt',
    actualField: 'medicalallowamt',
  },
  {
    label: 'Education Allowance',
    masterField: 'masteducationallowamt',
    lopField: 'dededucationallowamt',
    actualField: 'educationallowamt',
  },
  {
    label: 'City Allowance',
    masterField: 'mastcityallowamt',
    lopField: 'dedcityallowamt',
    actualField: 'cityallowamt',
  },
  {
    label: 'Special Allowance',
    masterField: 'mastspecialallowamt',
    lopField: 'dedspecialallowamt',
    actualField: 'specialallowamt',
  },
  {
    label: 'Dress Allowance',
    masterField: 'mastdressallowamt',
    lopField: 'deddressallowamt',
    actualField: 'dressallowamt',
  },
  {
    label: 'Helper Allowance',
    masterField: 'masthelperallowamt',
    lopField: 'dedhelperallowamt',
    actualField: 'helperallowamt',
  },
  {
    label: 'Other Allowance 1',
    masterField: 'mastother1allowamt',
    lopField: 'dedother1allowamt',
    actualField: 'other1allowamt',
  },
  {
    label: 'Other Allowance 2',
    masterField: 'mastother2allowamt',
    lopField: 'dedother2allowamt',
    actualField: 'other2allowamt',
  },
  {
    label: 'Other Allowance 3',
    masterField: 'mastother3allowamt',
    lopField: 'dedother3allowamt',
    actualField: 'other3allowamt',
  },
  {
    label: 'Other Allowance 4',
    masterField: 'mastother4allowamt',
    lopField: 'dedother4allowamt',
    actualField: 'other4allowamt',
  },
  {
    label: 'Other Allowance 5',
    masterField: 'mastother5allowamt',
    lopField: 'dedother5allowamt',
    actualField: 'other5allowamt',
  },
  { label: 'OT Amount', actualField: 'otamt' },
  {
    label: 'Salary Before Deduction',
    actualField: 'salarybeforeded',
    isBold: true,
    isSeparator: true,
  },
  // ── Deductions ─────────────────────────────────────────────────────────────
  { label: 'EPF (Employee)', actualField: 'epfemployeeamt' },
  { label: 'VPF (Employee)', actualField: 'vpfemployeeamt' },
  { label: 'ESI (Employee)', actualField: 'esiemployeeamt' },
  {
    label: 'Professional Tax',
    actualField: 'proftaxamt',
    editableField: 'proftaxamt',
  },
  {
    label: 'TDS',
    masterField: 'masttdsamt',
    actualField: 'tdsamt',
    editableField: 'tdsamt',
  },
  {
    label: 'Other Deduction 1',
    masterField: 'mastother1dedamt',
    actualField: 'other1dedamt',
    editableField: 'other1dedamt',
  },
  {
    label: 'Other Deduction 2',
    masterField: 'mastother2dedamt',
    actualField: 'other2dedamt',
    editableField: 'other2dedamt',
  },
  { label: 'Late Amount', actualField: 'lateamt', editableField: 'lateamt' },
  // Virtual field: sums currentPayingLoanAmt across lstloanInstallments
  { label: 'Salary Advance Deduction', actualField: '__loanTotal' },
  // ── Net ────────────────────────────────────────────────────────────────────
  {
    label: 'Net Salary',
    actualField: 'netsalary',
    isTotal: true,
    isSeparator: true,
  },
];

// ─────────────────────────────────────────────────────────────────────────────
// Helpers
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Recalculate derived totals after any editable change
// ─────────────────────────────────────────────────────────────────────────────

const recalcItem = (item: SalaryListItem): SalaryListItem => {
  const n = (v: string | number | null | undefined) =>
    parseFloat(String(v ?? '0')) || 0;

  const loanTotal = (item.lstloanInstallments ?? []).reduce(
    (s, l) => s + (l.currentPayingLoanAmt ?? 0),
    0
  );

  const totaldedamt =
    n(item.epfemployeeamt) +
    n(item.vpfemployeeamt) +
    n(item.esiemployeeamt) +
    n(item.proftaxamt) +
    n(item.tdsamt) +
    n(item.other1dedamt) +
    n(item.other2dedamt) +
    n(item.lateamt) +
    loanTotal;

  const netsalary = n(item.grosssalary) - totaldedamt;

  return {
    ...item,
    totaldedamt: String(totaldedamt.toFixed(2)),
    netsalary: String(netsalary.toFixed(2)),
  };
};

const fmt = (v: string | number | null | undefined): string => {
  if (v === null || v === undefined || v === '') return '—';
  const n = typeof v === 'string' ? parseFloat(v) : v;
  if (isNaN(n) || n === 0) return '—';
  return `${n.toLocaleString('en-IN', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })}`;
};

const fmtRaw = (v: string | number | null | undefined): string => {
  if (v === null || v === undefined || v === '') return '';
  const n = typeof v === 'string' ? parseFloat(v) : v;
  return isNaN(n) ? '' : String(n);
};

/**
 * Resolve an actual-column value.
 * Handles the virtual '__loanTotal' key by summing lstloanInstallments[*].currentPayingLoanAmt.
 */
const resolveActual = (
  item: SalaryListItem,
  field: string | undefined
): number | string | null => {
  if (!field) return null;
  if (field === '__loanTotal') {
    return (item.lstloanInstallments ?? []).reduce(
      (sum, l) => sum + (l.currentPayingLoanAmt ?? 0),
      0
    );
  }
  return (item as any)[field] ?? null;
};

// ─────────────────────────────────────────────────────────────────────────────
// Edit Dialog
// ─────────────────────────────────────────────────────────────────────────────

const EditDialog: React.FC<{
  open: boolean;
  field: EditableField | null;
  onClose: () => void;
  onSave: (v: string) => void;
}> = ({ open, field, onClose, onSave }) => {
  const [value, setValue] = useState('');
  React.useEffect(() => {
    if (field) setValue(fmtRaw(field.currentValue));
  }, [field]);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '16px',
          boxShadow: '0 24px 64px rgba(99,102,241,0.18)',
          border: '1px solid rgba(99,102,241,0.12)',
          overflow: 'hidden',
        },
      }}
    >
      <Box
        sx={{
          height: 3,
          background: 'linear-gradient(90deg,#6366f1,#8b5cf6,#06b6d4)',
        }}
      />
      <DialogTitle
        sx={{
          pb: 1,
          pt: 2.5,
          fontFamily: "'DM Sans',sans-serif",
          fontWeight: 700,
          fontSize: '1rem',
          color: '#1e293b',
        }}
      >
        Edit — {field?.label}
      </DialogTitle>
      <DialogContent sx={{ pt: '8px !important' }}>
        <TextField
          autoFocus
          fullWidth
          size="small"
          label="Amount"
          type="number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          sx={{
            mt: 1,
            '& .MuiOutlinedInput-root': {
              borderRadius: '10px',
              '& fieldset': { borderColor: 'rgba(99,102,241,0.3)' },
              '&:hover fieldset': { borderColor: '#6366f1' },
              '&.Mui-focused fieldset': { borderColor: '#6366f1' },
            },
          }}
        />
      </DialogContent>
      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          size="small"
          sx={{ borderRadius: '8px', textTransform: 'none', color: '#64748b' }}
        >
          Cancel
        </Button>
        <Button
          onClick={() => {
            onSave(value);
            onClose();
          }}
          variant="contained"
          size="small"
          sx={{
            borderRadius: '8px',
            textTransform: 'none',
            background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
            boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
            fontWeight: 600,
          }}
        >
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Loan Installments Dialog
// ─────────────────────────────────────────────────────────────────────────────

const LoanInstallmentsDialog: React.FC<{
  open: boolean;
  installments: LoanInstallment[];
  onClose: () => void;
  onSave: (updated: LoanInstallment[]) => void;
}> = ({ open, installments, onClose, onSave }) => {
  const [local, setLocal] = useState<LoanInstallment[]>([]);

  useEffect(() => {
    setLocal(installments.map((i) => ({ ...i })));
  }, [installments, open]);

  const handleChange = (idx: number, val: string) => {
    setLocal((prev) =>
      prev.map((item, i) =>
        i === idx
          ? { ...item, currentPayingLoanAmt: parseFloat(val) || 0 }
          : item
      )
    );
  };

  const total = local.reduce((s, l) => s + (l.currentPayingLoanAmt ?? 0), 0);

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '16px',
          boxShadow: '0 24px 64px rgba(99,102,241,0.18)',
          border: '1px solid rgba(99,102,241,0.12)',
          overflow: 'hidden',
        },
      }}
    >
      <Box
        sx={{
          height: 3,
          background: 'linear-gradient(90deg,#6366f1,#8b5cf6,#06b6d4)',
        }}
      />
      <DialogTitle
        sx={{
          pb: 1,
          pt: 2.5,
          fontFamily: "'DM Sans',sans-serif",
          fontWeight: 700,
          fontSize: '1rem',
          color: '#1e293b',
          display: 'flex',
          alignItems: 'center',
          gap: 1,
        }}
      >
        <AccountBalanceWallet sx={{ color: '#6366f1', fontSize: 20 }} />
        Salary Advance Installments
      </DialogTitle>

      <DialogContent sx={{ pt: '8px !important' }}>
        {local.length === 0 ? (
          <Typography
            color="#94a3b8"
            fontSize="0.82rem"
            fontFamily="'DM Sans',sans-serif"
            textAlign="center"
            py={3}
          >
            No installments found.
          </Typography>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow
                sx={{ background: 'linear-gradient(135deg,#1e1b4b,#312e81)' }}
              >
                {['#', 'Doc ID', 'Balance', 'Paying Now'].map((h, i) => (
                  <TableCell
                    key={i}
                    align={i >= 2 ? 'right' : 'left'}
                    sx={{
                      color: '#c7d2fe',
                      fontFamily: "'DM Sans',sans-serif",
                      fontWeight: 700,
                      fontSize: '0.68rem',
                      letterSpacing: '0.07em',
                      textTransform: 'uppercase',
                      py: 1,
                      px: 1.5,
                    }}
                  >
                    {h}
                  </TableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {local.map((inst, idx) => (
                <TableRow
                  key={inst.docId}
                  sx={{ '&:nth-of-type(odd)': { bgcolor: '#fafbff' } }}
                >
                  <TableCell
                    sx={{
                      fontFamily: "'DM Sans',sans-serif",
                      fontSize: '0.75rem',
                      color: '#64748b',
                      py: 0.8,
                      px: 1.5,
                    }}
                  >
                    {idx + 1}
                  </TableCell>
                  <TableCell
                    sx={{
                      fontFamily: "'DM Mono',monospace",
                      fontSize: '0.72rem',
                      color: '#334155',
                      py: 0.8,
                      px: 1.5,
                    }}
                  >
                    {inst.docId}
                  </TableCell>
                  <TableCell align="right" sx={{ py: 0.8, px: 1.5 }}>
                    <Typography
                      fontFamily="'DM Mono',monospace"
                      fontSize="0.75rem"
                      fontWeight={600}
                      color="#0f172a"
                    >
                      {inst.balanceInstallmentAmt.toLocaleString('en-IN')}
                    </Typography>
                  </TableCell>
                  <TableCell align="right" sx={{ py: 0.8, px: 1.5 }}>
                    <TextField
                      size="small"
                      type="number"
                      value={inst.currentPayingLoanAmt}
                      onChange={(e) => handleChange(idx, e.target.value)}
                      inputProps={{
                        min: 0,
                        max: inst.balanceInstallmentAmt,
                        style: {
                          textAlign: 'right',
                          fontFamily: "'DM Mono',monospace",
                          fontSize: '0.78rem',
                          padding: '4px 8px',
                        },
                      }}
                      sx={{
                        width: 130,
                        '& .MuiOutlinedInput-root': {
                          borderRadius: '8px',
                          '& fieldset': { borderColor: 'rgba(99,102,241,0.3)' },
                          '&:hover fieldset': { borderColor: '#6366f1' },
                          '&.Mui-focused fieldset': { borderColor: '#6366f1' },
                        },
                      }}
                    />
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}

        {/* Total row */}
        {local.length > 0 && (
          <Box
            sx={{
              mt: 1.5,
              px: 1.5,
              py: 1,
              borderRadius: '10px',
              background: 'linear-gradient(90deg,#eef2ff,#f5f3ff)',
              border: '1.5px solid #c7d2fe',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <Typography
              fontFamily="'DM Sans',sans-serif"
              fontSize="0.78rem"
              fontWeight={700}
              color="#4338ca"
            >
              Total Deduction
            </Typography>
            <Typography
              fontFamily="'DM Mono',monospace"
              fontSize="0.88rem"
              fontWeight={800}
              color="#6366f1"
            >
              {total.toLocaleString('en-IN', { minimumFractionDigits: 2 })}
            </Typography>
          </Box>
        )}
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2.5, gap: 1 }}>
        <Button
          onClick={onClose}
          size="small"
          sx={{ borderRadius: '8px', textTransform: 'none', color: '#64748b' }}
        >
          Cancel
        </Button>
        <Button
          onClick={() => {
            onSave(local);
            onClose();
          }}
          variant="contained"
          size="small"
          sx={{
            borderRadius: '8px',
            textTransform: 'none',
            background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
            boxShadow: '0 4px 12px rgba(99,102,241,0.35)',
            fontWeight: 600,
          }}
        >
          Update
        </Button>
      </DialogActions>
    </Dialog>
  );
};
// ─────────────────────────────────────────────────────────────────────────────
// Employee row
// ─────────────────────────────────────────────────────────────────────────────

const EmployeeSalaryRow: React.FC<{
  item: SalaryListItem;
  onUpdate: (u: Partial<SalaryListItem>) => void;
  idx: number;
  otherAllowCaptions: Record<string, string>;
  otherDedCaptions: Record<string, string>;
  isDisabled: boolean;
}> = ({ item, onUpdate, idx, otherAllowCaptions, otherDedCaptions, isDisabled }) => {
  const captionMap: Record<string, string> = {
    ...otherAllowCaptions,
    ...otherDedCaptions,
  };
  const resolveLabel = (row: RowDef): string => {
    if (row.actualField && captionMap[row.actualField]) {
      return captionMap[row.actualField];
    }
    return row.label;
  };
  const [open, setOpen] = useState(false);
  const [editDialog, setEditDialog] = useState<EditableField | null>(null);
  const [localItem, setLocalItem] = useState<SalaryListItem>(item);
  const [loanDialog, setLoanDialog] = useState(false);

  const net = parseFloat(localItem.netsalary || '0');

  const thStyle = {
    py: 1,
    px: 1.5,
    fontSize: '0.68rem',
    fontWeight: 700,
    fontFamily: "'DM Sans',sans-serif",
    letterSpacing: '0.08em',
    textTransform: 'uppercase' as const,
    background: 'transparent',
    borderBottom: '1px solid rgba(99,102,241,0.3)',
    whiteSpace: 'nowrap' as const,
  };

  const cell = (
    val: string | number | null | undefined,
    isLop = false,
    isTotal = false
  ) => {
    const str = fmt(val);
    return (
      <Typography
        variant="body2"
        sx={{
          fontFamily: "'DM Mono','Courier New',monospace",
          fontSize: '0.78rem',
          fontWeight: isTotal ? 800 : 500,
          letterSpacing: '-0.01em',
          color: isLop
            ? str === '—'
              ? '#cbd5e1'
              : '#ef4444'
            : isTotal
            ? '#6366f1'
            : str === '—'
            ? '#cbd5e1'
            : '#1e293b',
        }}
      >
        {str}
      </Typography>
    );
  };

  return (
    <>
      <TableRow
        onClick={() => setOpen(!open)}
        sx={{
          cursor: 'pointer',
          transition: 'background 0.15s',
          bgcolor: open
            ? 'rgba(99,102,241,0.04)'
            : idx % 2 === 0
            ? '#fff'
            : '#fafbff',
          '&:hover': { bgcolor: 'rgba(99,102,241,0.06)' },
          borderLeft: open ? '3px solid #6366f1' : '3px solid transparent',
        }}
      >
        <TableCell sx={{ py: 1.2, px: 1.5, width: 40 }}>
          <IconButton size="small" sx={{ color: '#6366f1' }}>
            {open ? (
              <KeyboardArrowUpIcon fontSize="small" />
            ) : (
              <KeyboardArrowDownIcon fontSize="small" />
            )}
          </IconButton>
        </TableCell>
        <TableCell sx={{ py: 1.2, px: 1.5 }}>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Avatar
              sx={{
                width: 34,
                height: 34,
                fontSize: '0.72rem',
                fontWeight: 700,
                fontFamily: "'DM Sans',sans-serif",
                background: 'linear-gradient(135deg,#6366f1,#8b5cf6)',
                boxShadow: '0 2px 8px rgba(99,102,241,0.35)',
              }}
            >
              {/* {localItem.employeeName
                .split(' ')
                .map((name) => name[0])
                .join('')} */}
            </Avatar>
            <Box>
              <Typography
                variant="body2"
                fontWeight={700}
                fontFamily="'DM Sans',sans-serif"
                fontSize="0.82rem"
                color="#1e293b"
              >
                {localItem.employeeName}
              </Typography>
              {/* <Typography
                variant="caption"
                color="#94a3b8"
                fontFamily="'DM Sans',sans-serif"
              >
                Dept: {localItem.departmentcode?.slice(-4)}
              </Typography> */}
            </Box>
          </Stack>
        </TableCell>
        <TableCell sx={{ py: 1.2, px: 1.5 }} align="center">
          <Stack
            direction="row"
            spacing={0.5}
            justifyContent="center"
            flexWrap="wrap"
            gap={0.5}
          >
            <Chip
              label={`W: ${localItem.wdays}d`}
              size="small"
              sx={{
                fontSize: '0.65rem',
                height: 20,
                bgcolor: '#ede9fe',
                color: '#7c3aed',
                fontWeight: 700,
              }}
            />
            <Chip
              label={`P: ${localItem.pdays}d`}
              size="small"
              sx={{
                fontSize: '0.65rem',
                height: 20,
                bgcolor: '#dcfce7',
                color: '#15803d',
                fontWeight: 700,
              }}
            />
            {parseFloat(localItem.leavedays ?? '0') > 0 && (
              <Chip
                label={`L: ${localItem.leavedays}d`}
                size="small"
                sx={{
                  fontSize: '0.65rem',
                  height: 20,
                  bgcolor: '#fee2e2',
                  color: '#b91c1c',
                  fontWeight: 700,
                }}
              />
            )}
          </Stack>
        </TableCell>
        <TableCell sx={{ py: 1.2, px: 1.5 }} align="right">
          <Typography
            fontFamily="'DM Mono',monospace"
            fontSize="0.82rem"
            fontWeight={700}
            color="#0f172a"
          >
            {/* ₹ */}
            {parseFloat(localItem.grosssalary).toLocaleString('en-IN')}
          </Typography>
        </TableCell>
        <TableCell sx={{ py: 1.2, px: 1.5 }} align="right">
          <Typography
            fontFamily="'DM Mono',monospace"
            fontSize="0.82rem"
            fontWeight={600}
            color="#ef4444"
          >
            {parseFloat(localItem.totaldedamt).toLocaleString('en-IN')}
          </Typography>
        </TableCell>
        <TableCell sx={{ py: 1.2, px: 1.5 }} align="right">
          <Box
            sx={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: 0.5,
              bgcolor: 'rgba(34,197,94,0.08)',
              px: 1.5,
              py: 0.4,
              borderRadius: '20px',
            }}
          >
            <AccountBalanceWallet sx={{ fontSize: 14, color: '#16a34a' }} />
            <Typography
              fontFamily="'DM Mono',monospace"
              fontSize="0.82rem"
              fontWeight={800}
              color="#16a34a"
            >
              {net.toLocaleString('en-IN')}
            </Typography>
          </Box>
        </TableCell>
      </TableRow>

      {/* Expanded */}
      <TableRow>
        <TableCell colSpan={6} sx={{ p: 0, borderBottom: 'none' }}>
          <Collapse in={open} timeout="auto" unmountOnExit>
            <Box
              sx={{
                mx: 2,
                my: 1.5,
                borderRadius: '14px',
                border: '1px solid #e2e8f0',
                overflow: 'hidden',
                boxShadow: '0 4px 24px rgba(99,102,241,0.07)',
              }}
            >
              <Table size="small" sx={{ tableLayout: 'fixed' }}>
                <TableHead>
                  <TableRow
                    sx={{
                      background:
                        'linear-gradient(135deg,#1e1b4b 0%,#312e81 100%)',
                    }}
                  >
                    <TableCell
                      sx={{ ...thStyle, color: '#c7d2fe', width: '38%' }}
                    >
                      Component
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ ...thStyle, color: '#c7d2fe', width: '20%' }}
                    >
                      Master
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ ...thStyle, color: '#fca5a5', width: '20%' }}
                    >
                      LOP Deduction
                    </TableCell>
                    <TableCell
                      align="right"
                      sx={{ ...thStyle, color: '#86efac', width: '20%' }}
                    >
                      Actual
                    </TableCell>
                    <TableCell
                      align="center"
                      sx={{ ...thStyle, color: '#c7d2fe', width: '8%' }}
                    >
                      &nbsp;
                    </TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {/* {SALARY_ROWS.map((row, ri) => { */}
                  {SALARY_ROWS.filter((row) => {
                    if (row.isSeparator || row.isTotal) return true; // always show totals/separators
                    const masterVal = row.masterField
                      ? (localItem as any)[row.masterField]
                      : undefined;
                    const actualVal = resolveActual(localItem, row.actualField);
                    const hasMaster =
                      masterVal !== null &&
                      masterVal !== undefined &&
                      masterVal !== '' &&
                      parseFloat(String(masterVal)) !== 0;
                    const hasActual =
                      actualVal !== null &&
                      actualVal !== undefined &&
                      actualVal !== '' &&
                      parseFloat(String(actualVal)) !== 0;
                    return hasMaster || hasActual;
                  }).map((row, ri) => {
                    const { isSeparator: isSep, isTotal } = row;
                    const masterVal = row.masterField
                      ? (localItem as any)[row.masterField]
                      : undefined;
                    const lopVal = row.lopField
                      ? (localItem as any)[row.lopField]
                      : undefined;
                    const actualVal = resolveActual(localItem, row.actualField);

                    const rowBg = isTotal
                      ? 'linear-gradient(90deg,#f0fdf4,#dcfce7)'
                      : isSep
                      ? 'linear-gradient(90deg,#eef2ff,#f5f3ff)'
                      : ri % 2 === 0
                      ? '#fff'
                      : '#fafbff';

                    return (
                      <TableRow
                        key={row.label}
                        sx={{
                          background: rowBg,
                          '& td': {
                            borderTop: isSep
                              ? '2px solid #6366f1'
                              : '1px solid #f1f5f9',
                            borderBottom: 'none',
                            py: isTotal ? 1.2 : isSep ? 0.9 : 0.65,
                            px: 1.5,
                          },
                        }}
                      >
                        <TableCell>
                          <Typography
                            variant="caption"
                            sx={{
                              fontFamily: "'DM Sans',sans-serif",
                              fontSize: isTotal ? '0.8rem' : '0.73rem',
                              fontWeight:
                                isTotal || row.isBold || isSep ? 700 : 500,
                              color: isTotal
                                ? '#166534'
                                : isSep
                                ? '#4338ca'
                                : '#334155',
                              letterSpacing: isTotal ? '0.02em' : 0,
                              textTransform: isTotal ? 'uppercase' : 'none',
                            }}
                          >
                            {/* {row.label} */}
                            {resolveLabel(row)}
                          </Typography>
                        </TableCell>
                        <TableCell align="right">
                          {cell(masterVal, false, isTotal)}
                        </TableCell>
                        <TableCell align="right">
                          {lopVal !== undefined ? (
                            cell(lopVal, true)
                          ) : (
                            <Typography
                              variant="body2"
                              sx={{
                                color: '#cbd5e1',
                                fontSize: '0.76rem',
                                fontFamily: 'monospace',
                              }}
                            >
                              —
                            </Typography>
                          )}
                        </TableCell>
                        <TableCell align="right">
                          {cell(actualVal, false, isTotal)}
                        </TableCell>
                        <TableCell align="center">
                          {(row.editableField ||
                            row.actualField === '__loanTotal') && (
                            <Tooltip
                              // title={
                              //   row.actualField === '__loanTotal'
                              //     ? 'Edit Installments'
                              //     : `Edit ${row.label}`
                              // }
                              title={
                                row.actualField === '__loanTotal'
                                  ? 'Edit Installments'
                                  : `Edit ${resolveLabel(row)}`
                              }
                              placement="left"
                              arrow
                            >
                              <IconButton
                                size="small"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  if (row.actualField === '__loanTotal') {
                                    setLoanDialog(true);
                                  } else {
                                    const cv = String(
                                      resolveActual(
                                        localItem,
                                        row.editableField as string
                                      ) ?? '0'
                                    );
                                    setEditDialog({
                                      field: row.editableField!,
                                      // label: row.label,
                                      label: resolveLabel(row),
                                      currentValue: cv,
                                    });
                                  }
                                }}
                                sx={{
                                  width: 22,
                                  height: 22,
                                  color: '#6366f1',
                                  bgcolor: 'rgba(99,102,241,0.08)',
                                  borderRadius: '6px',
                                  '&:hover': {
                                    bgcolor: 'rgba(99,102,241,0.18)',
                                  },
                                }}
                                disabled={isDisabled}
                              >
                                <EditNoteIcon sx={{ fontSize: 14 }} />
                              </IconButton>
                            </Tooltip>
                          )}
                        </TableCell>
                      </TableRow>
                    );
                  })}
                </TableBody>
              </Table>
            </Box>
          </Collapse>
        </TableCell>
      </TableRow>

      <EditDialog
        open={!!editDialog}
        field={editDialog}
        onClose={() => setEditDialog(null)}
        // onSave={(newVal) => {
        //   if (!editDialog) return;
        //   const updated = { ...localItem, [editDialog.field]: newVal };
        //   setLocalItem(updated);
        //   onUpdate({ [editDialog.field]: newVal });
        // }}
        onSave={(newVal) => {
          if (!editDialog) return;
          const updated = recalcItem({
            ...localItem,
            [editDialog.field]: newVal,
          });
          setLocalItem(updated);
          onUpdate(updated); // pass full recalculated item instead of partial
        }}
      />

      <LoanInstallmentsDialog
        open={loanDialog}
        installments={localItem.lstloanInstallments ?? []}
        onClose={() => setLoanDialog(false)}
        onSave={(updatedInstallments) => {
          const updated = recalcItem({
            ...localItem,
            lstloanInstallments: updatedInstallments,
          });
          setLocalItem(updated);
          onUpdate(updated);
        }}
      />
    </>
  );
};

// ─────────────────────────────────────────────────────────────────────────────
// Main export
// ─────────────────────────────────────────────────────────────────────────────

export const SalaryTable: React.FC<SalaryTableProps> = ({
  salaryData,
  otherAllowCaptions = {},
  otherDedCaptions = {},
  onUpdateSalaryItem,
  isDisabled = true,
}) => {
  const totals = salaryData.salaryList.reduce(
    (acc, cur) => ({
      gross: acc.gross + parseFloat(cur.grosssalary || '0'),
      ded: acc.ded + parseFloat(cur.totaldedamt || '0'),
      net: acc.net + parseFloat(cur.netsalary || '0'),
    }),
    { gross: 0, ded: 0, net: 0 }
  );

  const summaryCards = [
    {
      label: 'Gross Total',
      value: totals.gross,
      icon: <TrendingUp />,
      color: '#6366f1',
      bg: '#eef2ff',
    },
    {
      label: 'Total Deductions',
      value: totals.ded,
      icon: <TrendingDown />,
      color: '#ef4444',
      bg: '#fef2f2',
    },
    {
      label: 'Net Payable',
      value: totals.net,
      icon: <AccountBalanceWallet />,
      color: '#16a34a',
      bg: '#f0fdf4',
    },
  ];

  return (
    <Box sx={{ px: 0, pb: 3 }}>
      {/* Summary cards */}
      <Box sx={{ display: 'flex', gap: 2, mb: 2.5, flexWrap: 'wrap' }}>
        {summaryCards.map((c) => (
          <Box
            key={c.label}
            sx={{
              flex: '1 1 180px',
              minWidth: 160,
              px: 2.5,
              py: 1.8,
              borderRadius: '14px',
              background: c.bg,
              border: `1.5px solid ${c.color}22`,
              display: 'flex',
              alignItems: 'center',
              gap: 1.5,
              boxShadow: `0 2px 12px ${c.color}18`,
            }}
          >
            <Box sx={{ color: c.color, display: 'flex' }}>
              {React.cloneElement(c.icon, { sx: { fontSize: 28 } })}
            </Box>
            <Box>
              <Typography
                variant="caption"
                sx={{
                  color: '#64748b',
                  fontFamily: "'DM Sans',sans-serif",
                  fontWeight: 600,
                  fontSize: '0.65rem',
                  textTransform: 'uppercase',
                  letterSpacing: '0.08em',
                }}
              >
                {c.label}
              </Typography>
              <Typography
                variant="h6"
                sx={{
                  color: c.color,
                  fontFamily: "'DM Mono',monospace",
                  fontWeight: 800,
                  lineHeight: 1.2,
                  fontSize: '1.05rem',
                }}
              >
                {c.value.toLocaleString('en-IN', { maximumFractionDigits: 0 })}
              </Typography>
            </Box>
          </Box>
        ))}
      </Box>

      {/* Table */}
      <TableContainer
        component={Paper}
        elevation={0}
        sx={{
          borderRadius: '16px',
          border: '1px solid #e2e8f0',
          overflow: 'hidden',
          boxShadow: '0 4px 24px rgba(99,102,241,0.07)',
        }}
      >
        <Box
          sx={{
            height: 3,
            background:
              'linear-gradient(90deg,#6366f1 0%,#8b5cf6 50%,#06b6d4 100%)',
          }}
        />
        <Box
          sx={{
            px: 2.5,
            py: 1.5,
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            borderBottom: '1px solid #f1f5f9',
            background: '#fff',
          }}
        >
          <Box>
            <Typography
              variant="subtitle1"
              fontWeight={700}
              fontFamily="'DM Sans',sans-serif"
              color="#1e293b"
              fontSize="0.95rem"
            >
              Salary Breakdown
            </Typography>
            <Typography
              variant="caption"
              color="#94a3b8"
              fontFamily="'DM Sans',sans-serif"
            >
              {salaryData.salaryList.length} employee
              {salaryData.salaryList.length !== 1 ? 's' : ''} · Click row to
              expand details
            </Typography>
          </Box>
          <Chip
            icon={<InfoOutlinedIcon sx={{ fontSize: '14px !important' }} />}
            label="Master / LOP / Actual"
            size="small"
            sx={{
              fontSize: '0.65rem',
              bgcolor: '#eef2ff',
              color: '#6366f1',
              fontWeight: 600,
              border: '1px solid #c7d2fe',
            }}
          />
        </Box>

        <Table>
          <TableHead>
            <TableRow sx={{ background: '#f8fafc' }}>
              {(
                [
                  '',
                  'Employee',
                  'Attendance',
                  'Gross',
                  'Deductions',
                  'Net Salary',
                ] as const
              ).map((h, i) => (
                <TableCell
                  key={i}
                  align={i >= 3 ? 'right' : i === 2 ? 'center' : 'left'}
                  sx={{
                    width: i === 0 ? 40 : undefined,
                    fontFamily: "'DM Sans',sans-serif",
                    fontWeight: 700,
                    fontSize: '0.73rem',
                    color:
                      i === 4 ? '#ef4444' : i === 5 ? '#16a34a' : '#475569',
                    textTransform: 'uppercase',
                    letterSpacing: '0.06em',
                    borderBottom: '2px solid #e2e8f0',
                  }}
                >
                  {h}
                </TableCell>
              ))}
            </TableRow>
          </TableHead>
          <TableBody>
            {salaryData.salaryList.map((item, idx) => (
              // <EmployeeSalaryRow
              //   key={item.employeecode}
              //   item={item}
              //   idx={idx}
              //   onUpdate={(u) => onUpdateSalaryItem?.(item.employeecode, u)}
              // />
              <EmployeeSalaryRow
                key={item.employeecode}
                item={item}
                idx={idx}
                otherAllowCaptions={otherAllowCaptions}
                otherDedCaptions={otherDedCaptions}
                onUpdate={(u) => onUpdateSalaryItem?.(item.employeecode, u)}
                isDisabled={isDisabled}
              />
            ))}
          </TableBody>
        </Table>

        <Box
          sx={{
            px: 2.5,
            py: 1.2,
            background: '#f8fafc',
            borderTop: '1px solid #e2e8f0',
            textAlign: 'center',
          }}
        >
          <Typography
            variant="caption"
            color="#94a3b8"
            fontFamily="'DM Sans',sans-serif"
          >
            End of salary list · {salaryData.salaryList.length} record
            {salaryData.salaryList.length !== 1 ? 's' : ''}
          </Typography>
        </Box>
      </TableContainer>
    </Box>
  );
};

export default SalaryTable;
