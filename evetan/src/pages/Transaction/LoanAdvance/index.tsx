import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { MODES, ModeType } from '../../../components/ENUMS-TS';
import {
  Container,
  CssBaseline,
  Grid,
  Paper,
  ThemeProvider,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
  Divider,
  Box,
  Alert,
  LinearProgress,
  CircularProgress,
  Chip,
} from '@mui/material';
import { Option, theme, yesNoOptions } from '../utils';
import {
  DmBox,
  DmTopBar,
  DmConfirmationModal,
  DmAutocomplete,
  DmTextfield,
  handleKeyDown,
  useAuthContext,
  DmMultiHelp,
  DmAutosizeTextarea,
  validateNumber,
  DmSearchModal,
  ModifyReason,
  getUnixTimestamp,
  convertDateToUnixTimestamp,
  showToast,
  findMenuItem,
} from '@dataman-erp/shared-ts';
import { useDispatch, useSelector } from 'react-redux';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';

import {
  setFormData,
  setSelectedEmployee,
  setLoanTypes,
  setIsLoading,
  setError,
  resetForm,
  updateInstallments,
  setEmployeeSearchResults,
  setTotalEmployees,
  EmployeeDetail,
  LoanType,
  LoanAdvanceFormData,
  LoanAdvanceRootState,
  AppDispatch,
} from '@dataman-erp/redux_states_ts';

import {
  getEmployeeDetails,
  saveLoanRecord,
  getLoanRecord,
  approveLoan,
  deleteLoanRecord,
  getModifyReasons,
  getModifyHistoryApi,
  SaveLoanRecordRequest,
  ModifyReasonMdlDTO,
  EmployeeDetail as ApiEmployeeDetail,
  LoanType as ApiLoanType,
  PaginationRequest,
  getAllLoanDetails,
  LoanRecordDetail,
  ModifyReasonDetail,
  ModifyReasonOption,
  ModifyHistoryItem,
} from './../../../services/LoanAdvanceEntryApis/api';

import {
  calculateInstallments,
  formatDateToTimestamp,
  formatDateForDisplay,
  calculateNumberOfInstallments,
} from './loanAdvanceHelpers';
import { debounce } from 'lodash';
import { useDmContext } from '@dataman-erp/shared';
import { useLocation } from 'react-router-dom';

// ─── Status badge helper ───────────────────────────────────────────────────────
const StatusBadge = ({ status }: { status: string }) => {
  const config =
    status === '2'
      ? { label: 'Paid', bg: '#dcfce7', color: '#15803d', dot: '#22c55e' }
      : status === '1'
      ? { label: 'Partial', bg: '#fef9c3', color: '#a16207', dot: '#eab308' }
      : { label: 'Pending', bg: '#fee2e2', color: '#b91c1c', dot: '#ef4444' };

  return (
    <Box
      sx={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: 0.75,
        px: 1.5,
        py: 0.4,
        borderRadius: '20px',
        fontSize: '0.72rem',
        fontWeight: 600,
        letterSpacing: '0.02em',
        backgroundColor: config.bg,
        color: config.color,
        border: `1px solid ${config.dot}30`,
      }}
    >
      <Box
        sx={{
          width: 6,
          height: 6,
          borderRadius: '50%',
          backgroundColor: config.dot,
          flexShrink: 0,
        }}
      />
      {config.label}
    </Box>
  );
};

// ─── Section header component ─────────────────────────────────────────────────
const SectionLabel = ({ children }: { children: React.ReactNode }) => (
  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1.5, mb: 0.5 }}>
    <Box
      sx={{
        width: 3,
        height: 16,
        borderRadius: 4,
        background: 'linear-gradient(180deg, #6366f1 0%, #8b5cf6 100%)',
        flexShrink: 0,
      }}
    />
    <Typography
      variant="overline"
      sx={{
        fontSize: '0.68rem',
        fontWeight: 700,
        letterSpacing: '0.12em',
        color: '#6b7280',
        lineHeight: 1,
      }}
    >
      {children}
    </Typography>
  </Box>
);

// ─── Component ────────────────────────────────────────────────────────────────
const LoanAdvance = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;
  const controlPermission = permissionObj?.controlPermission || [];
  const dispatch = useDispatch<AppDispatch>();
  const { token } = useAuthContext();

  const {
    formData,
    selectedEmployee,
    loanTypes,
    employeeSearchResults,
    isLoading,
    error,
    totalEmployees,
  } = useSelector((state: LoanAdvanceRootState) => state.loanAdvance);

  const [mode, setMode] = useState<ModeType>(MODES.BROWSE);
  const [modifyModal, setModifyModal] = useState<boolean>(false);
  const [openCloseModal, setOpenCloseModal] = useState(false);
  const [content, setContent] = useState('');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [modifyHistory, setModifyHistory] = useState<ModifyHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [modifyReasons, setModifyReasons] = useState<ModifyReasonOption[]>([]);
  const [selectedRow, setSelectedRow] = useState<string>('');

  const searchColumns = [
    { field: 'recId', headerName: 'Document No.', flex: 1 },
    { field: 'employeeName', headerName: 'Employee Name', flex: 1 },
    { field: 'departmentName', headerName: 'Department Name', flex: 1 },
    { field: 'manualCode', headerName: 'Employee Code', flex: 1 },
    { field: 'preparedBy', headerName: 'Prepared By', flex: 1 },
  ];

  const [selectedLoanType, setSelectedLoanType] = useState<ApiLoanType | null>(
    null
  );
  const [localInstallments, setLocalInstallments] = useState<any[]>([]);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const [isCalculatingInstallments, setIsCalculatingInstallments] =
    useState(false);
  const [debouncedFormData, setDebouncedFormData] = useState({
    loanAmount: formData.loanAmount,
    installmentAmt: formData.installmentAmt,
    dueDate: formData.dueDate,
  });

  const config = { headers: { Authorization: token || '' } };
  const isDisabled = mode === MODES.BROWSE;
  const hasData = !!formData.docId;

  // useEffect(() => {
  // console.log('selectedEmployee', selectedEmployee);
  // console.log('formData', formData);
  // }, [selectedEmployee, formData]);

  const validateLoanAndInstallment = (
    loanAmount: string,
    installmentAmount: string
  ): boolean => {
    const loanAmt = parseFloat(loanAmount || '0');
    const installAmt = parseFloat(installmentAmount || '0');
    if (installAmt <= 0) {
      dispatch(setError('Installment amount must be greater than 0'));
      return false;
    }
    if (loanAmt <= 0) {
      dispatch(setError('Loan amount must be greater than 0'));
      return false;
    }
    if (installAmt > loanAmt) {
      dispatch(
        setError('Installment amount cannot be greater than loan amount')
      );
      return false;
    }
    return true;
  };

  const debouncedCalculateInstallments = useCallback(
    debounce((loanAmount: string, installmentAmt: string, dueDate: string) => {
      if (loanAmount && installmentAmt && dueDate) {
        setIsCalculatingInstallments(true);
        const numberOfInstallments = calculateNumberOfInstallments(
          loanAmount,
          installmentAmt
        );
        dispatch(setFormData({ totalInstallments: numberOfInstallments }));
        const calculatedInstallments = calculateInstallments(
          loanAmount,
          installmentAmt,
          dueDate
        );
        setLocalInstallments(calculatedInstallments);
        dispatch(updateInstallments(calculatedInstallments));
        setTimeout(() => {
          setIsCalculatingInstallments(false);
        }, 500);
      }
    }, 500),
    [dispatch]
  );

  useEffect(() => {
    setDebouncedFormData({
      loanAmount: formData.loanAmount,
      installmentAmt: formData.installmentAmt,
      dueDate: formData.dueDate,
    });
  }, [formData.loanAmount, formData.installmentAmt, formData.dueDate]);

  useEffect(() => {
    debouncedCalculateInstallments(
      debouncedFormData.loanAmount || '',
      debouncedFormData.installmentAmt || '',
      debouncedFormData.dueDate || ''
    );
    return () => {
      debouncedCalculateInstallments.cancel();
    };
  }, [debouncedFormData, debouncedCalculateInstallments]);

  const fetchEmployeeRows = useCallback(
    async (page: number, pageSize: number, field: string | null) => {
      if (!field) return { data: [], isLast: true };
      const payload: PaginationRequest = {
        page: page.toString(),
        size: pageSize.toString(),
        filters: [
          {
            field,
            operator: 'beginswith',
            value: selectedEmployee?.employeeName ?? '',
            dataType: 'String',
          },
        ],
        sort: [{ field, order: 'desc' }],
      };
      try {
        const response = await getEmployeeDetails(payload, config);
        const data = response.data || [];
        const total = response.totalCount || 0;
        dispatch(setEmployeeSearchResults(data as any));
        dispatch(setTotalEmployees(total));
        return {
          data: data as EmployeeDetail[],
          isLast: data.length < pageSize,
        };
      } catch (error) {
        console.error('Failed to fetch employees:', error);
        return { data: [], isLast: true };
      }
    },
    [dispatch, selectedEmployee?.employeeName]
  );

  const employeeColumns = [
    { field: 'manualCode', headerName: 'Manual Code', width: 120 },
    { field: 'employeeName', headerName: 'Employee Name', width: 200 },
    { field: 'departmentName', headerName: 'Department', width: 150 },
  ];

  const handleEmployeeChange = (employee: any) => {
    if (
      employee &&
      typeof employee === 'object' &&
      'employeeCode' in employee
    ) {
      dispatch(setSelectedEmployee(employee as EmployeeDetail));
    } else {
      dispatch(
        setSelectedEmployee({
          manualCode: '',
          employeeName: employee,
          departmentCode: '',
          departmentName: '',
          employeeCode: '',
        })
      );
    }
  };

  const handleLoanTypeChange = (loanType: ApiLoanType | null) => {
    setSelectedLoanType(loanType);
    if (loanType) {
      dispatch(setFormData({ vType: loanType.code }));
    }
  };

  const handleInputChange = (
    field: keyof LoanAdvanceFormData,
    value: string
  ) => {
    dispatch(setFormData({ [field]: value }));
  };

  const handleDateChange = (
    field: keyof LoanAdvanceFormData,
    value: Dayjs | null
  ) => {
    if (value) {
      const isoString = value.toISOString();
      const timestamp = convertDateToUnixTimestamp(isoString).toString();
      dispatch(setFormData({ [field]: timestamp }));
    } else {
      dispatch(setFormData({ [field]: '' }));
    }
  };

  const handleLoanAmountChange = (value: string) => {
    if (!value || !formData.installmentAmt) {
      dispatch(setFormData({ totalInstallments: '0' }));
      setLocalInstallments([]);
      dispatch(updateInstallments([]));
      return;
    }
    if (formData.installmentAmt && value !== '') {
      const numberOfInstallments = calculateNumberOfInstallments(
        value,
        formData.installmentAmt
      );
      dispatch(setFormData({ totalInstallments: numberOfInstallments }));
    }
  };

  const handleInstallmentAmountChange = (value: string) => {
    if (!value || !formData.loanAmount) {
      dispatch(setFormData({ totalInstallments: '0' }));
      setLocalInstallments([]);
      dispatch(updateInstallments([]));
      return;
    }
    if (formData.loanAmount && value !== '') {
      const numberOfInstallments = calculateNumberOfInstallments(
        formData.loanAmount,
        value
      );
      dispatch(setFormData({ totalInstallments: numberOfInstallments }));
    }
  };

  const handleAction = useCallback(
    (action: string) => {
      switch (action) {
        case 'Add':
          setMode(MODES.ADD);
          dispatch(resetForm());
          setSelectedLoanType(null);
          setLocalInstallments([]);
          break;
        case 'Edit':
          setMode(MODES.EDIT);
          break;
        case 'Delete':
          if (mode === MODES.BROWSE && formData.docId) {
            setModifyModal(true);
          }
          break;
        case 'Save':
          if (formData.docId !== undefined && formData.docId !== null) {
            setModifyModal(true);
          } else {
            setContent('save the loan record');
            setOpenCloseModal(true);
          }
          break;
        case 'Cancel':
          setMode(MODES.BROWSE);
          dispatch(resetForm());
          setLocalInstallments([]);
          break;
      }
    },
    [dispatch, formData.docId]
  );

  const handleModalConfirm = async () => {
    setOpenCloseModal(false);
    switch (content) {
      case 'save':
        await handleSave();
        break;
      case 'delete':
        await handleDelete();
        break;
      case 'cancel':
        dispatch(resetForm());
        setSelectedLoanType(null);
        setLocalInstallments([]);
        break;
    }
  };

  const handleCloseModal = async (state: boolean) => {
    if (state === false) {
      setOpenCloseModal(false);
    } else {
      if (content === 'save the loan record') {
        await handleSave();
      }
      setOpenCloseModal(false);
    }
  };

  const handleSave = async () => {
    dispatch(setIsLoading(true));
    const savePayload: SaveLoanRecordRequest = {
      docId: formData.docId || null,
      vType: formData.vType || null,
      vno: formData.vno || null,
      recIdPrefix: formData.recIdPrefix || null,
      recId: formData.recId || null,
      vPrefix: formData.vPrefix || null,
      vDate: getUnixTimestamp().toString(),
      employeeCode: formData.employeeCode,
      departmentCode: formData.departmentCode || null,
      departmentName: formData.departmentName,
      remark: formData.remark || '',
      advanceAmt: formData.loanAmount || '',
      totalInstallments: formData.totalInstallments || '',
      dueDate: formData.dueDate || '',
      installmentAmt: formData.installmentAmt || '',
      isOpening: formData.isOpening || '',
      uEntDt: formData.uEntDt || null,
      uName: formData.uName || null,
      preparedBy: formData.preparedBy || null,
      preparedDt: formData.preparedDt || null,
      site_Code: formData.site_Code || null,
      approvedBy: formData.approvedBy || null,
      approvalDateTime: formData.approvalDateTime || null,
      wtaCode: formData.wtaCode || null,
      transferDt: formData.transferDt || null,
      u_EntDt_LatestLine: formData.u_EntDt_LatestLine || null,
      preparedByIP: formData.preparedByIP || null,
      loanInstallmentDtoList: localInstallments,
      modifyReasonMdlDTO:
        mode === 'Edit' ? formData?.modifyReasonMdlDTO ?? null : null,
    };
    try {
      const result = await saveLoanRecord(savePayload, config);
      if (typeof result === 'object' && result !== null && 'status' in result) {
        if (result?.status === 'success') {
          setMode(MODES.BROWSE);
          dispatch(resetForm());
          setLocalInstallments([]);
          setModifyModal(false);
          showToast('success', 'Salary Advance record saved successfully.');
        }
        if (result.status === 'fail') {
          const errorMessage = result?.error?.[0];
          showToast('error', errorMessage || '');
        }
      }
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to save loan record'));
    } finally {
      dispatch(setIsLoading(false));
    }
  };

  const handleDelete = async () => {
    if (!formData.docId) return;
    if (!formData.modifyReasonMdlDTO) {
      dispatch(setError('Modify reason is required for deletion'));
      return;
    }
    dispatch(setIsLoading(true));
    const deleteReason: ModifyReasonMdlDTO = formData.modifyReasonMdlDTO;
    try {
      const response = await deleteLoanRecord(
        formData.docId,
        deleteReason,
        config
      );
      if (
        typeof response === 'object' &&
        response !== null &&
        'status' in response
      ) {
        if (response?.status === 'success') {
          dispatch(resetForm());
          setLocalInstallments([]);
          setMode(MODES.BROWSE);
          dispatch(resetForm());
          setModifyModal(false);
        }
        if (response.status === 'fail') {
          const errorMessage = response?.error?.[0];
          showToast('error', errorMessage || '');
        }
      }
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to delete loan record'));
    } finally {
      dispatch(setIsLoading(false));
    }
  };

  const handleApprove = async () => {
    if (!formData.docId) return;
    dispatch(setIsLoading(true));
    try {
      await approveLoan(formData.docId);
      const updatedRecord = await getLoanRecord(formData.docId);
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to approve loan'));
    } finally {
      dispatch(setIsLoading(false));
    }
  };

  const moveRec = async (docId: string) => {
    dispatch(setIsLoading(true));
    try {
      const record = await getLoanRecord(docId, config);
      if (record) {
        const parseDateFromApi = (dateStr: string | null): string => {
          if (!dateStr) return '';
          if (/^\d+$/.test(dateStr.trim())) return dateStr;
          try {
            const date = dayjs(dateStr, 'DD-MMM-YYYY');
            if (date.isValid())
              return Math.floor(date.valueOf() / 1000).toString();
          } catch (error) {
            console.error('Error parsing date:', error);
          }
          return '';
        };
        setSelectedRow(record?.docId);
        const formData: Partial<LoanAdvanceFormData> = {
          docId: record.docId,
          vType: record.vType,
          vno: record.vno,
          recIdPrefix: record.recIdPrefix,
          recId: record.recId,
          vPrefix: record.vprefix,
          vDate: parseDateFromApi(record.vDate) || '',
          employeeCode: record.employeeCode,
          departmentCode: record.departmentCode,
          departmentName: record.departmentName,
          loanAmount: String(Number(record.advanceAmt).toFixed(2)),
          remark: record.remark,
          totalInstallments: record.totalInstallments,
          dueDate: parseDateFromApi(record.dueDate) || '',
          installmentAmt: String(Number(record.installmentAmt).toFixed(2)),
          isOpening: record.isOpening,
          uEntDt: record.uentDt,
          uName: record.uname,
          preparedBy: record.preparedBy,
          preparedDt: record.preparedDt,
          site_Code: record.site_Code,
          approvedBy: record.approvedBy,
          approvalDateTime: record.approvalDateTime,
          wtaCode: record.wtaCode,
          transferDt: record.transferDt,
          u_EntDt_LatestLine: record.u_EntDt_LatestLine || '',
          preparedByIP: record.preparedByIP,
          loanInstallmentDtoList: record.loanInstallmentDtoList.map(
            (installment) => ({
              docId: installment.docId,
              vsno: installment.vsno,
              installmentAmt: installment.installmentAmt,
              receiveAmt: installment.receiveAmt,
              isStatus: installment.isStatus,
              installmentDate:
                parseDateFromApi(installment.installmentDate) || '',
            })
          ),
          modifyReasonMdlDTO: record.modifyReasonMdlDTO,
        };
        dispatch(setFormData(formData));
        dispatch(
          setSelectedEmployee({
            manualCode: record.manualCode,
            employeeCode: record.employeeCode,
            employeeName: record.employeeName,
            departmentCode: record.departmentCode,
            departmentName: record.departmentName,
          })
        );
        const installments = record.loanInstallmentDtoList.map(
          (installment) => ({
            docId: installment.docId,
            vsno: installment.vsno,
            installmentAmt: installment.installmentAmt,
            receiveAmt: installment.receiveAmt,
            isStatus: installment.isStatus,
            installmentDate:
              parseDateFromApi(installment.installmentDate) || '',
          })
        );
        setLocalInstallments(installments);
      }
      setIsSearchModalOpen(false);
      setMode(MODES.BROWSE);
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to fetch loan record'));
    } finally {
      dispatch(setIsLoading(false));
    }
  };

  const totalLoanAmount = useMemo(() => {
    return localInstallments.reduce(
      (sum, inst) => sum + parseFloat(inst.installmentAmt),
      0
    );
  }, [localInstallments]);

  const handleModifyClose = () => {
    setModifyModal(false);
  };

  const handleModifySubmit = async () => {
    if (mode === MODES.BROWSE) {
      handleDelete();
      return;
    }
    await handleSave();
  };

  const callModifyReasonHistoryApis = async (id: string | number) => {
    try {
      const code =
        typeof id === 'string' || typeof id === 'number'
          ? id.toString()
          : formData.docId;
      if (code) {
        const response = await getModifyHistoryApi(code, config);
        if (Array.isArray(response)) {
          const mappedData =
            response?.map((item, index) => ({
              id: String(index + 1),
              reason: item?.modifyReason || '',
              remark: item?.remark || '',
              mode: item?.mode || '',
              dateTime: item?.dateTime || '',
              userName: item?.userName || '',
              accountUnit: item.siteSName || '',
            })) || [];
          setModifyHistory(mappedData);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchModifyReasons = async () => {
    try {
      const res = (await getModifyReasons(config)) as ModifyReasonOption[];
      if (Array.isArray(res)) {
        setModifyReasons(res || []);
      }
    } catch {
      setModifyReasons([]);
    }
  };

  const handleModifyChange = (data: any) => {
    const modifyData = {
      keyCode: data.reason?.code || '',
      keyValue: data.reason?.name || '',
      remark: data?.remark,
      mode: mode === MODES.EDIT ? 'UPDATE' : 'DELETE',
      lstCancelReason: null,
    };
    dispatch(
      setFormData({
        modifyReasonMdlDTO: { ...formData.modifyReasonMdlDTO, ...modifyData },
      })
    );
  };

  // ─── Stat summary pills ───────────────────────────────────────────────────
  const paidCount = localInstallments.filter((i) => i.isStatus === '2').length;
  const partialCount = localInstallments.filter(
    (i) => i.isStatus === '1'
  ).length;
  const pendingCount = localInstallments.filter(
    (i) => i.isStatus !== '2' && i.isStatus !== '1'
  ).length;

  // ─── Render ───────────────────────────────────────────────────────────────
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DmBox
        sx={{ flexGrow: 1, backgroundColor: '#f1f5f9', minHeight: '100vh' }}
      >
        {/* Loading bar */}
        {isLoading && (
          <LinearProgress
            sx={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 9999,
              height: 3,
              '& .MuiLinearProgress-bar': {
                background: 'linear-gradient(90deg, #6366f1, #8b5cf6, #a78bfa)',
              },
              backgroundColor: '#e0e7ff',
            }}
          />
        )}

        <DmTopBar
          title="Salary Advance"
          mode={mode as ModeType}
          onAction={handleAction}
          onSearchClick={() => setIsSearchModalOpen(true)}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={topBarPermission}
          controlPermission={controlPermission}
        />

        {error && (
          <Alert
            severity="error"
            sx={{
              mx: 2,
              mt: 2,
              borderRadius: 2,
              border: '1px solid #fecaca',
              backgroundColor: '#fff5f5',
              '& .MuiAlert-icon': { color: '#dc2626' },
            }}
            onClose={() => dispatch(setError(null))}
          >
            {error}
          </Alert>
        )}

        {/* Full-height container — no outer page scroll */}
        <Box
          sx={{
            height: 'calc(100vh - 56px)', // subtract topbar height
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
              minHeight: 0, // critical: allows Paper to shrink inside flex parent
              overflow: 'hidden',
            }}
          >
            {/* ── Decorative top accent ── */}
            <Box
              sx={{
                height: 4,
                flexShrink: 0,
                background:
                  'linear-gradient(90deg, #6366f1 0%, #8b5cf6 50%, #06b6d4 100%)',
              }}
            />

            {/* Scrollable inner content */}
            <Box
              sx={{
                flex: 1,
                minHeight: 0,
                overflowY: 'auto',
                p: { xs: 2, sm: 2.5, md: 3 },
                '&::-webkit-scrollbar': { width: 5 },
                '&::-webkit-scrollbar-track': { backgroundColor: '#f1f5f9' },
                '&::-webkit-scrollbar-thumb': {
                  backgroundColor: '#cbd5e1',
                  borderRadius: 4,
                },
              }}
            >
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid container spacing={2.5}>
                  {/* ── Section: Employee ── */}
                  <Grid item xs={12}>
                    <SectionLabel>Employee Information</SectionLabel>
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <DmTextfield
                      fullWidth
                      size="small"
                      label="Employee Code"
                      value={selectedEmployee?.manualCode || ''}
                      disabled
                      variant="outlined"
                      InputProps={{ readOnly: true }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: '#f8fafc',
                          borderRadius: 1.5,
                          '& fieldset': { borderColor: '#e2e8f0' },
                        },
                        '& .MuiInputLabel-root': { fontSize: '0.82rem' },
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={6}>
                    <DmMultiHelp<EmployeeDetail>
                      value={selectedEmployee?.employeeName || ''}
                      setValue={handleEmployeeChange}
                      label="Employee"
                      required
                      columns={employeeColumns}
                      rows={employeeSearchResults}
                      setRows={(rows) => {
                        dispatch(
                          setEmployeeSearchResults(rows as EmployeeDetail[])
                        );
                      }}
                      setSelectedRow={handleEmployeeChange}
                      fetchRows={fetchEmployeeRows}
                      pageSize={10}
                      disabled={isDisabled}
                      helperText={validationErrors['Employee']}
                      idField="employeeCode"
                      displayField="employeeName"
                    />
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <DmTextfield
                      fullWidth
                      size="small"
                      label="Department"
                      value={selectedEmployee?.departmentName || ''}
                      disabled
                      variant="outlined"
                      InputProps={{ readOnly: true }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: '#f8fafc',
                          borderRadius: 1.5,
                          '& fieldset': { borderColor: '#e2e8f0' },
                        },
                        '& .MuiInputLabel-root': { fontSize: '0.82rem' },
                      }}
                    />
                  </Grid>

                  {/* ── Divider ── */}
                  <Grid item xs={12}>
                    <Box sx={{ my: 0.5, borderTop: '1px dashed #e2e8f0' }} />
                    <SectionLabel>Advance Details</SectionLabel>
                  </Grid>

                  {/* Opening */}
                  <Grid item xs={6} md={3}>
                    <DmAutocomplete
                      options={yesNoOptions}
                      size="small"
                      getOptionLabel={(option) => option.name}
                      value={
                        yesNoOptions.find(
                          (option) => option.code === formData.isOpening
                        ) || null
                      }
                      onChange={(_, newValue) =>
                        handleInputChange('isOpening', newValue?.code || '')
                      }
                      fullWidth
                      disabled={isDisabled}
                      textFieldProps={{
                        label: 'Opening',
                        variant: 'outlined',
                        required: true,
                        helperText: validationErrors['isOpening'],
                      }}
                    />
                  </Grid>

                  {/* Advance Amount */}
                  <Grid item xs={12} md={6}>
                    <DmTextfield
                      fullWidth
                      size="small"
                      label="Advance Amount"
                      value={formData.loanAmount || ''}
                      disabled={isDisabled}
                      onChange={(e) => {
                        const newValue = e.target.value;
                        if (newValue && formData.installmentAmt) {
                          if (
                            !validateLoanAndInstallment(
                              newValue,
                              formData.installmentAmt
                            )
                          )
                            return;
                        }
                        if (newValue === '') {
                          handleInputChange('loanAmount', newValue);
                          return;
                        }
                        if (validateNumber(newValue, 9, 2)) {
                          handleInputChange('loanAmount', newValue);
                        }
                      }}
                      onBlur={(e) => handleLoanAmountChange(e.target.value)}
                      variant="outlined"
                      required
                      sx={{
                        '& .MuiInputBase-input': {
                          textAlign: 'right',
                          fontVariantNumeric: 'tabular-nums',
                        },
                      }}
                    />
                  </Grid>

                  {/* Installment Amount */}
                  <Grid item xs={12} md={3}>
                    <DmTextfield
                      fullWidth
                      size="small"
                      label="Installment Amount"
                      value={formData.installmentAmt || ''}
                      disabled={isDisabled}
                      onChange={(e) => {
                        const newValue = e.target.value;
                        if (newValue && formData.loanAmount) {
                          if (
                            !validateLoanAndInstallment(
                              formData.loanAmount,
                              newValue
                            )
                          )
                            return;
                        }
                        if (newValue === '') {
                          handleInputChange('installmentAmt', newValue);
                          return;
                        }
                        if (validateNumber(newValue, 9, 2)) {
                          handleInputChange('installmentAmt', newValue);
                        }
                      }}
                      onBlur={(e) => {
                        handleInstallmentAmountChange(e.target.value);
                      }}
                      variant="outlined"
                      required
                      sx={{
                        '& .MuiInputBase-input': {
                          textAlign: 'right',
                          fontVariantNumeric: 'tabular-nums',
                        },
                      }}
                    />
                  </Grid>

                  {/* No. of Installments */}
                  <Grid item xs={12} md={3}>
                    <DmTextfield
                      fullWidth
                      size="small"
                      label="No. of Installments"
                      value={formData.totalInstallments}
                      disabled
                      variant="outlined"
                      InputProps={{ readOnly: true }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: '#f8fafc',
                          borderRadius: 1.5,
                          '& fieldset': { borderColor: '#e2e8f0' },
                        },
                        '& .MuiInputBase-input': {
                          textAlign: 'center',
                          fontWeight: 600,
                          color: '#6366f1',
                        },
                      }}
                    />
                  </Grid>

                  {/* Due Date */}
                  <Grid item xs={12} md={3}>
                    <DatePicker
                      label="Due Date"
                      value={
                        formData.dueDate
                          ? dayjs(parseInt(formData.dueDate) * 1000)
                          : null
                      }
                      onChange={(value) => handleDateChange('dueDate', value)}
                      disabled={isDisabled}
                      format="DD-MMM-YYYY"
                      slotProps={{
                        textField: {
                          size: 'small',
                          fullWidth: true,
                          variant: 'outlined',
                          required: true,
                        },
                      }}
                    />
                  </Grid>

                  {/* Remarks */}
                  <Grid item xs={12} md={6}>
                    <DmAutosizeTextarea
                      fullWidth
                      size="small"
                      label="Remark"
                      value={formData.remark}
                      disabled={isDisabled}
                      onChange={(e) =>
                        handleInputChange('remark', e.target.value)
                      }
                      variant="outlined"
                      inputProps={{ maxLength: 250 }}
                      minRows={1}
                      maxRows={3}
                      autoExpand={true}
                    />
                  </Grid>

                  {/* ── Installment Schedule ── */}
                  {localInstallments.length > 0 ? (
                    <>
                      <Grid item xs={12}>
                        <Box
                          sx={{ my: 0.5, borderTop: '1px dashed #e2e8f0' }}
                        />

                        {/* Section header row */}
                        <Box
                          sx={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            flexWrap: 'wrap',
                            gap: 1,
                            mb: 1.5,
                          }}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1.5,
                            }}
                          >
                            <Box
                              sx={{
                                width: 3,
                                height: 16,
                                borderRadius: 4,
                                background:
                                  'linear-gradient(180deg, #6366f1 0%, #8b5cf6 100%)',
                                flexShrink: 0,
                              }}
                            />
                            <Typography
                              variant="overline"
                              sx={{
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                letterSpacing: '0.12em',
                                color: '#6b7280',
                                lineHeight: 1,
                              }}
                            >
                              Installment Schedule
                            </Typography>
                            {isCalculatingInstallments && (
                              <Box
                                sx={{
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: 0.75,
                                }}
                              >
                                <CircularProgress
                                  size={12}
                                  sx={{ color: '#8b5cf6' }}
                                />
                                <Typography
                                  variant="caption"
                                  sx={{ color: '#8b5cf6', fontSize: '0.7rem' }}
                                >
                                  Recalculating…
                                </Typography>
                              </Box>
                            )}
                          </Box>

                          {/* Summary pills */}
                          {!isCalculatingInstallments && (
                            <Box
                              sx={{
                                display: 'flex',
                                gap: 0.75,
                                flexWrap: 'wrap',
                              }}
                            >
                              {paidCount > 0 && (
                                <Chip
                                  label={`${paidCount} Paid`}
                                  size="small"
                                  sx={{
                                    height: 22,
                                    fontSize: '0.68rem',
                                    fontWeight: 600,
                                    backgroundColor: '#dcfce7',
                                    color: '#15803d',
                                    border: '1px solid #86efac40',
                                  }}
                                />
                              )}
                              {partialCount > 0 && (
                                <Chip
                                  label={`${partialCount} Partial`}
                                  size="small"
                                  sx={{
                                    height: 22,
                                    fontSize: '0.68rem',
                                    fontWeight: 600,
                                    backgroundColor: '#fef9c3',
                                    color: '#a16207',
                                    border: '1px solid #fde04740',
                                  }}
                                />
                              )}
                              {pendingCount > 0 && (
                                <Chip
                                  label={`${pendingCount} Pending`}
                                  size="small"
                                  sx={{
                                    height: 22,
                                    fontSize: '0.68rem',
                                    fontWeight: 600,
                                    backgroundColor: '#fee2e2',
                                    color: '#b91c1c',
                                    border: '1px solid #fca5a540',
                                  }}
                                />
                              )}
                            </Box>
                          )}
                        </Box>
                      </Grid>

                      {isCalculatingInstallments ? (
                        <Grid item xs={12}>
                          <Box
                            sx={{
                              p: 3,
                              textAlign: 'center',
                              borderRadius: 2,
                              border: '1px dashed #c7d2fe',
                              backgroundColor: '#f5f3ff',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              gap: 1.5,
                            }}
                          >
                            <CircularProgress
                              size={20}
                              sx={{ color: '#8b5cf6' }}
                            />
                            <Typography
                              sx={{
                                color: '#7c3aed',
                                fontSize: '0.85rem',
                                fontWeight: 500,
                              }}
                            >
                              Calculating installment schedule…
                            </Typography>
                          </Box>
                        </Grid>
                      ) : (
                        <Grid item xs={12}>
                          {/*
                            Single TableContainer with stickyHeader.
                            colgroup pins widths so header + body + footer
                            all share the same column geometry — no misalignment.
                          */}
                          <TableContainer
                            sx={{
                              borderRadius: 2,
                              border: '1px solid #e2e8f0',
                              boxShadow: '0 2px 8px rgba(99,102,241,0.06)',
                              borderLeft: '3px solid #6366f1',
                              // maxHeight = 5 data rows (42px each) + header (42px) + footer (42px)
                              maxHeight: 5 * 42 + 42 + 42,
                              overflowY: 'auto',
                              '&::-webkit-scrollbar': { width: 4 },
                              '&::-webkit-scrollbar-track': {
                                backgroundColor: '#f1f5f9',
                              },
                              '&::-webkit-scrollbar-thumb': {
                                backgroundColor: '#cbd5e1',
                                borderRadius: 4,
                              },
                            }}
                          >
                            <Table
                              size="small"
                              stickyHeader
                              sx={{ tableLayout: 'fixed' }}
                            >
                              {/* colgroup: explicit widths shared by header, body, footer */}
                              <colgroup>
                                <col style={{ width: '52px' }} /> {/* # */}
                                <col style={{ width: '38%' }} />{' '}
                                {/* Due Date */}
                                <col style={{ width: '32%' }} /> {/* Amount */}
                                <col /> {/* Status — takes remaining */}
                              </colgroup>

                              {/* Sticky header */}
                              <TableHead>
                                <TableRow>
                                  {[
                                    { label: '#', align: 'left' as const },
                                    {
                                      label: 'Due Date',
                                      align: 'left' as const,
                                    },
                                    {
                                      label: 'Amount (₹)',
                                      align: 'right' as const,
                                    },
                                    { label: 'Status', align: 'left' as const },
                                  ].map(({ label, align }) => (
                                    <TableCell
                                      key={label}
                                      align={align}
                                      sx={{
                                        backgroundColor: '#1e293b',
                                        color: '#94a3b8',
                                        fontWeight: 700,
                                        fontSize: '0.7rem',
                                        letterSpacing: '0.08em',
                                        textTransform: 'uppercase',
                                        py: 1.25,
                                        borderBottom: 'none',
                                        whiteSpace: 'nowrap',
                                        position: 'sticky',
                                        top: 0,
                                        zIndex: 2,
                                      }}
                                    >
                                      {label}
                                    </TableCell>
                                  ))}
                                </TableRow>
                              </TableHead>

                              {/* Scrollable rows */}
                              <TableBody>
                                {localInstallments.map((inst) => (
                                  <TableRow
                                    key={inst.vsno}
                                    sx={{
                                      '&:nth-of-type(even)': {
                                        backgroundColor: '#f8fafc',
                                      },
                                      '&:hover': { backgroundColor: '#f0f4ff' },
                                      transition: 'background-color 0.15s',
                                    }}
                                  >
                                    <TableCell
                                      sx={{
                                        color: '#94a3b8',
                                        fontSize: '0.75rem',
                                        fontWeight: 600,
                                        py: 1,
                                      }}
                                    >
                                      {inst.vsno}
                                    </TableCell>
                                    <TableCell
                                      sx={{
                                        fontSize: '0.82rem',
                                        color: '#374151',
                                        py: 1,
                                      }}
                                    >
                                      {formatDateForDisplay(
                                        inst.installmentDate
                                      )}
                                    </TableCell>
                                    <TableCell
                                      align="right"
                                      sx={{
                                        fontWeight: 600,
                                        fontSize: '0.82rem',
                                        color: '#1e293b',
                                        fontVariantNumeric: 'tabular-nums',
                                        py: 1,
                                      }}
                                    >
                                      {parseFloat(
                                        inst.installmentAmt
                                      ).toLocaleString('en-IN', {
                                        minimumFractionDigits: 2,
                                        maximumFractionDigits: 2,
                                      })}
                                    </TableCell>
                                    <TableCell sx={{ py: 1 }}>
                                      <StatusBadge status={inst.isStatus} />
                                    </TableCell>
                                  </TableRow>
                                ))}
                              </TableBody>

                              {/* Pinned total row — sticky at the bottom */}
                              <TableHead
                                component="tfoot"
                                sx={{
                                  position: 'sticky',
                                  bottom: 0,
                                  zIndex: 2,
                                }}
                              >
                                <TableRow sx={{ backgroundColor: '#f1f5f9' }}>
                                  <TableCell
                                    colSpan={2}
                                    sx={{
                                      fontWeight: 700,
                                      fontSize: '0.78rem',
                                      color: '#475569',
                                      letterSpacing: '0.04em',
                                      textTransform: 'uppercase',
                                      py: 1.25,
                                      borderTop: '1px solid #e2e8f0',
                                    }}
                                  >
                                    Total Advance Amount
                                  </TableCell>
                                  <TableCell
                                    align="right"
                                    sx={{
                                      fontWeight: 800,
                                      fontSize: '0.9rem',
                                      color: '#6366f1',
                                      fontVariantNumeric: 'tabular-nums',
                                      py: 1.25,
                                      borderTop: '1px solid #e2e8f0',
                                    }}
                                  >
                                    ₹
                                    {totalLoanAmount.toLocaleString('en-IN', {
                                      minimumFractionDigits: 2,
                                      maximumFractionDigits: 2,
                                    })}
                                  </TableCell>
                                  <TableCell
                                    sx={{
                                      py: 1.25,
                                      borderTop: '1px solid #e2e8f0',
                                    }}
                                  />
                                </TableRow>
                              </TableHead>
                            </Table>
                          </TableContainer>
                        </Grid>
                      )}
                    </>
                  ) : formData.loanAmount &&
                    formData.installmentAmt &&
                    formData.dueDate &&
                    isCalculatingInstallments ? (
                    <Grid item xs={12}>
                      <Box
                        sx={{
                          p: 3,
                          textAlign: 'center',
                          borderRadius: 2,
                          border: '1px dashed #c7d2fe',
                          backgroundColor: '#f5f3ff',
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: 1.5,
                        }}
                      >
                        <CircularProgress size={20} sx={{ color: '#8b5cf6' }} />
                        <Typography
                          sx={{
                            color: '#7c3aed',
                            fontSize: '0.85rem',
                            fontWeight: 500,
                          }}
                        >
                          Calculating installment schedule…
                        </Typography>
                      </Box>
                    </Grid>
                  ) : null}
                </Grid>
              </LocalizationProvider>
            </Box>
            {/* end scrollable inner content */}
          </Paper>
        </Box>
        {/* end full-height container */}
      </DmBox>

      <DmConfirmationModal
        state={content}
        openCloseModal={openCloseModal}
        handleCloseModal={handleCloseModal}
      />

      <DmSearchModal
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        modalTitle={'Search Salary Advance Records'}
        isSelect={false}
        selectLinkedUserClick={(row: LoanRecordDetail | LoanRecordDetail[]) => {
          if (!Array.isArray(row)) {
            moveRec(row?.docId);
          }
        }}
        sortfield={'recId'}
        fetchRows={getAllLoanDetails}
        getRowId={(row) => row.docId}
        config={config}
        idField={'recId'}
        headerName="Document No."
      />

      <ModifyReason
        openCancelModel={modifyModal}
        handleCancelClose={handleModifyClose}
        selectedRow={selectedRow}
        onSubmit={handleModifySubmit}
        fetchHistory={callModifyReasonHistoryApis}
        historyRows={modifyHistory}
        historyLoading={historyLoading}
        fetchReason={fetchModifyReasons}
        modifyOptions={modifyReasons}
        handleModifyChange={(data) => handleModifyChange(data)}
      />
    </ThemeProvider>
  );
};

export default LoanAdvance;
