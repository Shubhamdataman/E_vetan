// LeaveApproval.tsx
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  Alert,
  Autocomplete,
  Box,
  Button,
  CircularProgress,
  CssBaseline,
  Dialog,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
  LinearProgress,
  Paper,
  Stack,
  TextField,
  ThemeProvider,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  CheckCircleOutline as ApproveIcon,
  Cancel as CancelIcon,
  Close as CloseIcon,
  Search as SearchIcon,
} from '@mui/icons-material';
import { DataGrid, GridColDef, GridRenderCellParams } from '@mui/x-data-grid';

// FIX 1: Import ThunkDispatch + AnyAction to build a local AppDispatch type.
//         This resolves "AsyncThunkAction is not assignable to UnknownAction"
//         without requiring a shared store import.
import { useDispatch, useSelector } from 'react-redux';
import type { ThunkDispatch, AnyAction } from '@reduxjs/toolkit';

import {
  fetchDepartments,
  fetchLeaveApprovalList,
  submitLeaveStatusUpdate,
  setSelectedDepartment,
  setSelectedStatusCode,
  clearError,
  LeaveApprovalState,
} from './leaveApprovalSlice';
import {
  ApiConfig,
  LeaveApprovalItem,
} from '../../../services/LeaveApproval/api';
import { theme } from '../utils';
import {
  DmAutocomplete,
  DmBox,
  DmTopBar,
  findMenuItem,
  useAuthContext,
} from '@dataman-erp/shared-ts';
import { FIELD_SX } from '../SalaryProcess';
import { useDmContext } from '@dataman-erp/shared';
import { useLocation } from 'react-router-dom';
import { MODES, ModeType } from '../../../components/ENUMS-TS/index';

// FIX 1 (continued): Local typed dispatch — understands thunk actions.
type AppDispatch = ThunkDispatch<
  { leaveApproval: LeaveApprovalState },
  unknown,
  AnyAction
>;

// ─── Constants ────────────────────────────────────────────────────────────────

const STATUS_OPTIONS = [
  { name: 'Pending', code: '0' },
  { name: 'Approved', code: '1' },
  { name: 'Rejected', code: '2' },
];

const STATUS_LABEL: Record<string, string> = {
  '0': 'Pending',
  '1': 'Approved',
  '2': 'Rejected',
};

// FIX 3: Type field as keyof LeaveApprovalItem so filter callbacks are fully typed
//         (no more "implicit any" on the 'r' parameter).
const SEARCH_COLUMN_OPTIONS: {
  label: string;
  field: keyof LeaveApprovalItem;
}[] = [
  { label: 'Employee Code', field: 'employeeManualCode' },
  { label: 'Employee Name', field: 'employeeName' },
  { label: 'Leave Type', field: 'leaveNature' },
  { label: 'Remark', field: 'remark' },
];

// ─── Confirm Action Dialog ─────────────────────────────────────────────────────

interface ConfirmDialogProps {
  open: boolean;
  action: 'approve' | 'reject' | null;
  row: LeaveApprovalItem | null;
  loading: boolean;
  onClose: () => void;
  onConfirm: (remark: string) => void;
}

const ConfirmActionDialog: React.FC<ConfirmDialogProps> = ({
  open,
  action,
  row,
  loading,
  onClose,
  onConfirm,
}) => {
  const [remark, setRemark] = useState('');

  useEffect(() => {
    if (open) setRemark('');
  }, [open]);

  const isApprove = action === 'approve';
  const accentColor = isApprove ? '#16a34a' : '#dc2626';
  const actionLabel = isApprove ? 'Approve' : 'Reject';

  return (
    <Dialog
      open={open}
      onClose={onClose}
      maxWidth="xs"
      fullWidth
      PaperProps={{
        elevation: 4,
        sx: {
          borderRadius: 3,
          border: `1.5px solid ${accentColor}22`,
          overflow: 'hidden',
        },
      }}
    >
      <Box sx={{ height: 4, background: accentColor }} />

      <DialogTitle
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          pb: 1,
          pt: 2,
          px: 2.5,
        }}
      >
        <Stack direction="row" alignItems="center" spacing={1}>
          {isApprove ? (
            <ApproveIcon sx={{ color: accentColor, fontSize: 22 }} />
          ) : (
            <CancelIcon sx={{ color: accentColor, fontSize: 22 }} />
          )}
          <Typography fontWeight={700} fontSize={15}>
            {actionLabel} Leave
          </Typography>
        </Stack>
        <IconButton size="small" onClick={onClose} disabled={loading}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </DialogTitle>

      <Divider />

      <DialogContent sx={{ px: 2.5, py: 2 }}>
        {row && (
          <Box sx={{ background: '#f8fafc', borderRadius: 2, p: 1.5, mb: 2 }}>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
            >
              Employee
            </Typography>
            <Typography fontWeight={600} fontSize={13}>
              {row.employeeName}{' '}
              <span style={{ color: '#64748b', fontWeight: 400 }}>
                ({row.employeeManualCode})
              </span>
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              mt={0.5}
            >
              {row.leaveNature} · {row.fromDate} → {row.toDate} ·{' '}
              {row.totalDays} day(s)
            </Typography>
          </Box>
        )}

        <Typography fontSize={13} mb={1.5} color="text.secondary">
          Are you sure you want to{' '}
          <strong style={{ color: accentColor }}>
            {actionLabel.toLowerCase()}
          </strong>{' '}
          this leave request?
        </Typography>

        <TextField
          label="Remark (optional)"
          value={remark}
          onChange={(e) => setRemark(e.target.value)}
          multiline
          rows={2}
          fullWidth
          size="small"
          sx={{ mb: 2 }}
        />

        <Stack direction="row" spacing={1.5} justifyContent="flex-end">
          <Button
            variant="outlined"
            size="small"
            onClick={onClose}
            disabled={loading}
            sx={{ borderRadius: 2, minWidth: 80 }}
          >
            Cancel
          </Button>
          <Button
            variant="contained"
            size="small"
            onClick={() => onConfirm(remark)}
            disabled={loading}
            sx={{
              borderRadius: 2,
              minWidth: 100,
              background: accentColor,
              '&:hover': { background: isApprove ? '#15803d' : '#b91c1c' },
            }}
          >
            {loading ? (
              <CircularProgress size={16} color="inherit" />
            ) : (
              `Yes, ${actionLabel}`
            )}
          </Button>
        </Stack>
      </DialogContent>
    </Dialog>
  );
};

// ─── Main Component ───────────────────────────────────────────────────────────

function LeaveApproval() {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;
  const [mode, setMode] = useState<ModeType>(MODES.BROWSE);

  // FIX 1: Cast useDispatch to AppDispatch — accepts thunk actions.
  const dispatch = useDispatch<AppDispatch>();

  // FIX 2: Type selector state explicitly; avoids (state: any) while not
  //         requiring a shared RootState import.
  const {
    departments,
    departmentsLoading,
    selectedDepartment,
    selectedStatusCode,
    leaveList,
    leaveListLoading,
    updateLoading,
    error,
  } = useSelector(
    (state: { leaveApproval: LeaveApprovalState }) => state.leaveApproval
  );

  const { token } = useAuthContext();
  const config: ApiConfig = { headers: { Authorization: token || '' } };

  const [dialogOpen, setDialogOpen] = useState(false);
  const [dialogAction, setDialogAction] = useState<'approve' | 'reject' | null>(
    null
  );
  const [dialogRow, setDialogRow] = useState<LeaveApprovalItem | null>(null);

  // FIX 3: Typed state — field is keyof LeaveApprovalItem, so filter callbacks below
  //         can infer 'r' as LeaveApprovalItem instead of 'any'.
  const [searchColumn, setSearchColumn] = useState<{
    label: string;
    field: keyof LeaveApprovalItem;
  }>(SEARCH_COLUMN_OPTIONS[0]);
  const [searchValue, setSearchValue] = useState('');

  useEffect(() => {
    dispatch(fetchDepartments(config));
  }, [dispatch, token]);

  const handleShowLeaves = useCallback(() => {
    if (!selectedDepartment) return;
    if (selectedDepartment.departmentcode && selectedStatusCode) {
      dispatch(
        fetchLeaveApprovalList({
          departmentCode: selectedDepartment.departmentcode,
          statusCode: selectedStatusCode,
          config,
        })
      );
    }
  }, [dispatch, selectedDepartment, selectedStatusCode, config]);

  const openDialog = (row: LeaveApprovalItem, action: 'approve' | 'reject') => {
    setDialogRow(row);
    setDialogAction(action);
    setDialogOpen(true);
  };

  const handleConfirm = async (remark: string) => {
    if (!dialogRow || !dialogAction) return;
    const newStatusCode = dialogAction === 'approve' ? '2' : '1';
    const rowSnapshot = dialogRow;
    setDialogOpen(false);
    setDialogRow(null);

    await dispatch(
      submitLeaveStatusUpdate({
        payload: {
          ...rowSnapshot,
          remark: remark || dialogRow.remark,
          statusCode: newStatusCode,
        },
        config,
      })
    );
    if (selectedDepartment && selectedStatusCode) {
      dispatch(
        fetchLeaveApprovalList({
          departmentCode: selectedDepartment.departmentcode,
          statusCode: selectedStatusCode,
          config,
        })
      );
    }
  };

  // ── Filtered rows — fully typed, no implicit any ──────────────────────────
  const filteredRows = useMemo(() => {
    let rows: LeaveApprovalItem[] = leaveList;

    if (selectedStatusCode !== null && selectedStatusCode !== '') {
      rows = rows.filter(
        (r: LeaveApprovalItem) => r.statusCode === selectedStatusCode
      );
    }

    if (searchValue.trim()) {
      const lower = searchValue.trim().toLowerCase();
      rows = rows.filter((r: LeaveApprovalItem) =>
        String(r[searchColumn.field] ?? '')
          .toLowerCase()
          .includes(lower)
      );
    }

    return rows;
  }, [leaveList, selectedStatusCode, searchValue, searchColumn]);

  // ── Columns ──────────────────────────────────────────────────────────────────

  const columns: GridColDef[] = useMemo(
    () => [
      {
        field: 'employeeManualCode',
        headerName: 'Emp. Code',
        width: 100,
        resizable: false,
        sortable: true,
      },
      {
        field: 'employeeName',
        headerName: 'Employee Name',
        flex: 1,
        minWidth: 140,
        resizable: false,
      },
      {
        field: 'leaveApplyDate',
        headerName: 'Apply Date',
        width: 110,
        resizable: false,
      },
      {
        field: 'totalDays',
        headerName: 'Days',
        width: 70,
        resizable: false,
        align: 'center',
        headerAlign: 'center',
      },
      {
        field: 'fromDate',
        headerName: 'From',
        width: 110,
        resizable: false,
      },
      {
        field: 'toDate',
        headerName: 'To',
        width: 110,
        resizable: false,
      },
      {
        field: 'remark',
        headerName: 'Remark',
        flex: 1,
        minWidth: 160,
        resizable: false,
        renderCell: (params: GridRenderCellParams) => (
          <Tooltip title={params.value ?? ''} placement="top" arrow>
            <Typography
              fontSize={12}
              sx={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                maxWidth: '100%',
                cursor: 'default',
              }}
            >
              {params.value}
            </Typography>
          </Tooltip>
        ),
      },
      {
        field: 'leaveNature',
        headerName: 'Leave Type',
        width: 160,
        resizable: false,
      },
      {
        field: 'statusCode',
        headerName: 'Status',
        width: 90,
        resizable: false,
        align: 'center',
        headerAlign: 'center',
        renderCell: (params: GridRenderCellParams) => {
          const code = params.value as string;
          const colors: Record<string, { bg: string; text: string }> = {
            '0': { bg: '#fef3c7', text: '#92400e' },
            '1': { bg: '#dcfce7', text: '#166534' },
            '2': { bg: '#fee2e2', text: '#991b1b' },
          };
          const c = colors[code] ?? { bg: '#f1f5f9', text: '#475569' };
          return (
            <Box
              sx={{
                px: 1,
                py: 0.3,
                borderRadius: 5,
                background: c.bg,
                color: c.text,
                fontSize: 11,
                fontWeight: 600,
                display: 'inline-flex',
              }}
            >
              {STATUS_LABEL[code] ?? code}
            </Box>
          );
        },
      },
      {
        field: '__actions',
        headerName: 'Action',
        width: 90,
        sortable: false,
        resizable: false,
        align: 'center',
        headerAlign: 'center',
        renderCell: (params: GridRenderCellParams) => {
          const row = params.row as LeaveApprovalItem;
          const isPending = row.statusCode === '0';
          return (
            <Stack direction="row" spacing={0.5} alignItems="center">
              <Tooltip title="Approve" arrow>
                <span>
                  <IconButton
                    size="small"
                    disabled={!isPending || updateLoading}
                    onClick={() => openDialog(row, 'approve')}
                    sx={{
                      color: isPending ? '#16a34a' : '#94a3b8',
                      '&:hover': { background: '#dcfce7' },
                    }}
                  >
                    <ApproveIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
              <Tooltip title="Reject" arrow>
                <span>
                  <IconButton
                    size="small"
                    disabled={!isPending || updateLoading}
                    onClick={() => openDialog(row, 'reject')}
                    sx={{
                      color: isPending ? '#dc2626' : '#94a3b8',
                      '&:hover': { background: '#fee2e2' },
                    }}
                  >
                    <CancelIcon fontSize="small" />
                  </IconButton>
                </span>
              </Tooltip>
            </Stack>
          );
        },
      },
    ],
    [updateLoading]
  );

  const isLoading = departmentsLoading || leaveListLoading;
  const hasData = leaveList.length > 0;

  const handleAction = (action: string) => {
    switch (action) {
      case 'Add':
        break;
      case 'Edit':
        break;
      case 'Delete':
        break;
      case 'Print':
        break;
      case 'Save':
        break;
      case 'Cancel':
        break;
      case 'Search':
        break;
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DmBox
        sx={{ flexGrow: 1, backgroundColor: '#f1f5f9', minHeight: '100vh' }}
      >
        {isLoading && (
          <LinearProgress
            sx={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999 }}
          />
        )}

        {error && (
          <Alert
            severity="error"
            sx={{ mx: 2, mt: 1 }}
            onClose={() => dispatch(clearError())}
          >
            {error}
          </Alert>
        )}

        <DmTopBar
          title="Leave Approval"
          mode={mode as ModeType}
          onAction={handleAction}
          onSearchClick={() => ''}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={''}
        />

        <DmBox
          sx={{
            height: 'calc(100vh - 56px)',
            display: 'flex',
            flexDirection: 'column',
            px: { xs: 1.5, sm: 2.5, md: 3 },
            pt: 2,
            pb: 2,
            boxSizing: 'border-box',
          }}
        >
          <Paper
            elevation={0}
            sx={{
              borderRadius: 3,
              border: '1px solid #e2e8f0',
              boxShadow:
                '0 4px 24px rgba(99,102,241,0.06), 0 1px 4px rgba(0,0,0,0.04)',
              background: '#ffffff',
              display: 'flex',
              flexDirection: 'column',
              flex: 1,
              minHeight: 0,
              overflow: 'hidden',
            }}
          >
            {/* Accent bar */}
            <Box
              sx={{
                height: 4,
                flexShrink: 0,
                background:
                  'linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%)',
              }}
            />

            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                p: { xs: 1.5, sm: 2, md: 2.5 },
                display: 'flex',
                flexDirection: 'column',
                gap: 2,
                '&::-webkit-scrollbar': { width: 5 },
                '&::-webkit-scrollbar-track': { backgroundColor: '#f1f5f9' },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: '#cbd5e1',
                  borderRadius: 4,
                },
              }}
            >
              {/* ── Filter Row ── */}
              <Grid container spacing={2} alignItems="center">
                <Grid item xs={12} sm={6} md={5}>
                  <DmAutocomplete
                    options={departments}
                    size="small"
                    getOptionLabel={(option: any) =>
                      option.departmentname ?? ''
                    }
                    value={selectedDepartment}
                    onChange={(_: any, newValue: any) =>
                      dispatch(setSelectedDepartment(newValue))
                    }
                    fullWidth
                    isOptionEqualToValue={(option: any, value: any) =>
                      option.departmentcode === value?.departmentcode
                    }
                    textFieldProps={{
                      label: 'Department',
                      variant: 'outlined',
                      required: true,
                      sx: FIELD_SX,
                    }}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={5}>
                  <Autocomplete
                    options={STATUS_OPTIONS}
                    size="small"
                    getOptionLabel={(o) => o.name}
                    value={
                      STATUS_OPTIONS.find(
                        (s) => s.code === selectedStatusCode
                      ) ?? null
                    }
                    onChange={(_, v) =>
                      dispatch(setSelectedStatusCode(v?.code ?? null))
                    }
                    isOptionEqualToValue={(o, v) => o.code === v?.code}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Status"
                        variant="outlined"
                        sx={FIELD_SX}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={2}>
                  <Button
                    fullWidth
                    variant="contained"
                    size="small"
                    onClick={handleShowLeaves}
                    disabled={isLoading || !selectedDepartment}
                    sx={{
                      ...FIELD_SX,
                      borderRadius: 2,
                      fontWeight: 600,
                      background: 'linear-gradient(135deg, #6366f1, #8b5cf6)',
                      '&:hover': {
                        background: 'linear-gradient(135deg, #4f46e5, #7c3aed)',
                      },
                    }}
                  >
                    {leaveListLoading ? (
                      <CircularProgress size={16} color="inherit" />
                    ) : (
                      'Show Leaves'
                    )}
                  </Button>
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <Autocomplete
                    options={SEARCH_COLUMN_OPTIONS}
                    size="small"
                    disableClearable
                    getOptionLabel={(o) => o.label}
                    value={searchColumn}
                    onChange={(_, v) => {
                      if (v) setSearchColumn(v);
                      setSearchValue('');
                    }}
                    isOptionEqualToValue={(o, v) => o.field === v.field}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        label="Search by"
                        variant="outlined"
                        sx={FIELD_SX}
                      />
                    )}
                  />
                </Grid>

                <Grid item xs={12} sm={6} md={3}>
                  <TextField
                    fullWidth
                    size="small"
                    placeholder={`Search ${searchColumn.label}…`}
                    value={searchValue}
                    onChange={(e) => setSearchValue(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon
                            fontSize="small"
                            sx={{ color: '#94a3b8' }}
                          />
                        </InputAdornment>
                      ),
                    }}
                    sx={FIELD_SX}
                  />
                </Grid>
              </Grid>

              {/* ── DataGrid ── */}
              <Box sx={{ flex: 1, minHeight: 400 }}>
                <DataGrid
                  rows={filteredRows}
                  columns={columns}
                  getRowId={(row) => row.docId}
                  density="compact"
                  disableColumnMenu
                  disableColumnResize
                  disableRowSelectionOnClick
                  loading={leaveListLoading}
                  pageSizeOptions={[25, 50, 100]}
                  initialState={{
                    pagination: { paginationModel: { pageSize: 25 } },
                  }}
                  getRowClassName={(params) =>
                    params.indexRelativeToCurrentPage % 2 === 0
                      ? 'row-even'
                      : 'row-odd'
                  }
                  sx={{
                    borderRadius: 2,
                    border: '1px solid #e2e8f0',
                    fontSize: 12,
                    '& .MuiDataGrid-columnHeader': {
                      background: '#f8fafc',
                      fontWeight: 700,
                      fontSize: 12,
                      color: '#374151',
                      borderBottom: '2px solid #e2e8f0',
                    },
                    '& .MuiDataGrid-columnSeparator': { display: 'none' },
                    '& .row-even': { background: '#ffffff' },
                    '& .row-odd': { background: '#f8fafc' },
                    '& .MuiDataGrid-row:hover': { background: '#eff6ff' },
                    '& .MuiDataGrid-cell': {
                      borderBottom: '1px solid #f1f5f9',
                      display: 'flex',
                      alignItems: 'center',
                    },
                    '& .MuiDataGrid-footerContainer': {
                      borderTop: '1px solid #e2e8f0',
                      background: '#f8fafc',
                    },
                  }}
                />
              </Box>
            </Box>
          </Paper>
        </DmBox>
      </DmBox>

      <ConfirmActionDialog
        open={dialogOpen}
        action={dialogAction}
        row={dialogRow}
        loading={updateLoading}
        onClose={() => setDialogOpen(false)}
        onConfirm={handleConfirm}
      />
    </ThemeProvider>
  );
}

export default LeaveApproval;
