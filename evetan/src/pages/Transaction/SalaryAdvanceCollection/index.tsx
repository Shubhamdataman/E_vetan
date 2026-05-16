import React, { useCallback, useEffect, useState, useMemo } from 'react';
import { MODES, ModeType } from '../../../components/ENUMS-TS';
import {
  Container,
  CssBaseline,
  Grid,
  Paper,
  ThemeProvider,
  Typography,
  Box,
  Alert,
  LinearProgress,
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
  DmFooter,
} from '@dataman-erp/shared-ts';
import { useDispatch, useSelector } from 'react-redux';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';
import {
  setSalaryAdvanceCollectionFormData as setFormData,
  setSalaryAdvanceCollectionSelectedEmployee as setSelectedEmployee,
  setSalaryAdvCollectionEmployeeSearchResults as setSearchResults,
  setSalaryAdvCollectionIsLoading as setIsLoading,
  setSalaryAdvCollectionError as setError,
  setSalaryAdvCollectionTotalEmployees as setTotalEmployees,
  resetSalaryAdvCollectionForm as resetForm,
} from '@dataman-erp/redux_states_ts';

// Import API functions
import {
  getEmployeeDetails,
  saveLoanRecord,
  findLoanRecords,
  getMoveRecord,
  deleteLoanRecord,
  getModifyReasons,
  getModifyReasonDetails,
  SaveRecordRequest,
  ModifyReasonMdlDTO,
  EmployeeDetail,
  PaginatedRequest,
  Filter,
  PaginatedApiResponse,
  FindRecord,
  MoveRecordData,
  ModifyReasonOption,
  ModifyReasonDetail,
  ApiConfig,
} from '../../../services/SalaryAdvanceCollectionApis/api';

// Redux state types
interface SalaryAdvanceCollectionFormData {
  docId: string | null;
  vType: string | null;
  vno: string | null;
  recIdPrefix: string | null;
  recId: string | null;
  vPrefix: string | null;
  vDate: string;
  employeeCode: string;
  departmentCode: string;
  remark: string;
  amount: string;
  paymentModeCode: string;
  paymentModeName: string;
  chqNo: string;
  chqDate: string;
  clgDate: string | null;
  clgRemark: string | null;
  uName: string | null;
  preparedBy: string | null;
  preparedDt: string | null;
  siteCode: string | null;
  approvedBy: string | null;
  approvalDateTime: string | null;
  wtaCode: string | null;
  transferDt: string | null;
  u_EntDt_LatestLine: string | null;
  preparedByIP: string | null;
  preparedInfo: string | null;
  modifiedInfo: string | null;
  modifyReasonMdlDTO: ModifyReasonMdlDTO | null;
  bankName?: string;
  instrumentNo?: string;
}

interface SalaryAdvanceCollectionState {
  formData: SalaryAdvanceCollectionFormData;
  selectedEmployee: EmployeeDetail | null;
  employeeSearchResults: EmployeeDetail[];
  isLoading: boolean;
  error: string | null;
  totalEmployees: number;
}

interface SalaryAdvanceCollectionRootState {
  salaryAdvanceCollection: SalaryAdvanceCollectionState;
}

interface AppDispatch {
  (action: any): any;
}

// Collection Mode Options
const collectionModeOptions = [
  { code: 'C', name: 'Cash' },
  { code: 'B', name: 'Bank' },
];

const createSaveRecordRequest = (
  data: Partial<SaveRecordRequest>
): SaveRecordRequest => ({
  docId: null,
  vType: null,
  vno: null,
  recIdPrefix: null,
  recId: null,
  vPrefix: null,
  vDate: '',
  employeeCode: '',
  departmentCode: '',
  remark: '',
  amount: '',
  paymentModeCode: '',
  paymentModeName: '',
  bankName: '',
  chqNo: '',
  chqDate: '',
  clgDate: null,
  clgRemark: null,
  uName: null,
  preparedBy: null,
  preparedDt: null,
  siteCode: null,
  approvedBy: null,
  approvalDateTime: null,
  wtaCode: null,
  transferDt: null,
  u_EntDt_LatestLine: null,
  preparedByIP: null,
  preparedInfo: null,
  modifiedInfo: null,
  modifyReasonMdlDTO: {
    keyCode: '',
    keyValue: '',
    mode: 'EDIT',
    remark: '',
    lstCancelReason: null,
  },
  ...data,
});

const createModifyReasonDTO = (
  keyCode: string,
  keyValue: string,
  mode: 'EDIT' | 'DELETE' | 'NEW',
  remark: string
): ModifyReasonMdlDTO => ({
  keyCode,
  keyValue,
  mode,
  remark,
  lstCancelReason: null,
});

// ---------- Component ----------
const SalaryAdvanceCollection = () => {
  const dispatch = useDispatch<AppDispatch>();
  const { token } = useAuthContext();

  // Get state from Redux
  const {
    formData,
    selectedEmployee,
    employeeSearchResults,
    isLoading,
    error,
    totalEmployees,
  } = useSelector(
    (state: SalaryAdvanceCollectionRootState) => state.salaryAdvanceCollection
  );

  const [mode, setMode] = useState<ModeType>(MODES.BROWSE);
  const [modifyModal, setModifyModal] = useState<boolean>(false);
  const [openCloseModal, setOpenCloseModal] = useState(false);
  const [content, setContent] = useState('');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [modifyHistory, setModifyHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [modifyReasons, setModifyReasons] = useState<ModifyReasonOption[]>([]);
  const [selectedRow, setSelectedRow] = useState<string>('');

  const searchColumns = [
    { field: 'recId', headerName: 'Collection No.', flex: 1 },
    { field: 'employeeName', headerName: 'Employee Name', flex: 1 },
    { field: 'departmentName', headerName: 'Department Name', flex: 1 },
    { field: 'manualCode', headerName: 'Employee Code', flex: 1 },
    { field: 'preparedBy', headerName: 'Prepared By', flex: 1 },
  ];

  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});

  const config: ApiConfig = {
    headers: {
      Authorization: token || '',
    },
  };

  const isDisabled = mode === MODES.BROWSE;
  const hasData = !!formData.docId;
  const isBankMode = formData.paymentModeCode === 'B';

  const [footerData, setFooterData] = useState({
    prepared: {
      label: 'Prepared By & Date',
      value: formData.preparedInfo || '',
    },
    modified: {
      label: 'Modified By & Date',
      value: formData.modifiedInfo || '',
    },
    approved: {
      label: 'Approved By & Date',
      value: formData.approvedBy || '',
    },
  });

  // ---------- Effects ----------
  // useEffect(() => {
  // console.log('selectedEmployee', selectedEmployee);
  // console.log('formData', formData);
  // }, [selectedEmployee, formData]);

  useEffect(() => {
    if (formData?.preparedInfo) {
      setFooterData({
        prepared: {
          label: 'Prepared By & Date',
          value: formData.preparedInfo || 'Not Prepared',
        },
        modified: {
          label: 'Modified By & Date',
          value: formData.modifiedInfo || 'Not Modified',
        },
        approved: {
          label: 'Approved By & Date',
          value: formData.approvedBy || 'Not Approved',
        },
      });
    }
  }, [formData]);

  // ---------- Employee MultiHelp Functions ----------
  const fetchEmployeeRows = useCallback(
    async (page: number, pageSize: number, field: string | null) => {
      if (!field) {
        return {
          data: [],
          isLast: true,
        };
      }

      const payload: PaginatedRequest = {
        page: page.toString(),
        size: pageSize.toString(),
        filters: [
          {
            field: field,
            operator: 'beginswith',
            value: selectedEmployee?.employeeName ?? '',
            dataType: 'String',
          },
        ],
        sort: [
          {
            field: field,
            order: 'desc',
          },
        ],
      };

      try {
        const response = await getEmployeeDetails(payload, config);
        // console.log('resss', response);
        if (!response) {
          return {
            data: [],
            isLast: true,
          };
        }
        let data: EmployeeDetail[] = [];
        if (response && 'data' in response) {
          data = response.data;
        }
        let totalCount = 0;
        if ('totalCount' in response) {
          totalCount = response.totalCount || 0;
        }

        // Update Redux state
        dispatch(setSearchResults(data));
        dispatch(setTotalEmployees(totalCount));

        return {
          data,
          isLast: data.length < pageSize,
        };
      } catch (error) {
        console.error('Failed to fetch employees:', error);
        return {
          data: [],
          isLast: true,
        };
      }
    },
    [selectedEmployee?.employeeName]
  );

  const employeeColumns = [
    { field: 'manualCode', headerName: 'Employee Code', width: 120 },
    { field: 'employeeName', headerName: 'Employee Name', width: 200 },
    { field: 'departmentName', headerName: 'Department', width: 150 },
  ];

  // ---------- Handlers ----------
  const handleEmployeeChange = (employee: any) => {
    // console.log('handleEmployeeChange', employee);
    if (
      employee &&
      typeof employee === 'object' &&
      'employeeCode' in employee
    ) {
      // Dispatch to update selected employee in Redux
      dispatch(setSelectedEmployee(employee as EmployeeDetail));

      // Update form data with employee details
      const formUpdates = {
        employeeCode: employee.employeeCode,
        departmentCode: employee.departmentCode,
      };
      dispatch(setFormData(formUpdates));
    } else {
      // Clear employee selection
      const emp: EmployeeDetail = {
        manualCode: '',
        employeeCode: '',
        employeeName: employee,
        departmentCode: '',
        departmentName: '',
      };

      dispatch(setSelectedEmployee(emp));
    }
  };

  const handleInputChange = (
    field: keyof SalaryAdvanceCollectionFormData,
    value: string
  ) => {
    const updates: any = { [field]: value };

    // If payment mode changes, clear bank-related fields if not bank mode
    if (field === 'paymentModeCode' && value !== 'B') {
      updates.bankName = '';
      updates.instrumentNo = '';
      updates.chqNo = '';
      updates.chqDate = '';
    }

    dispatch(setFormData(updates));
  };

  const handleDateChange = (
    field: keyof SalaryAdvanceCollectionFormData,
    value: Dayjs | null
  ) => {
    if (value) {
      const formattedDate = value ? dayjs(value).format('YYYY-MM-DD') : '';
      dispatch(setFormData({ [field]: formattedDate }));
    } else {
      dispatch(setFormData({ [field]: '' }));
    }
  };

  const handleAmountChange = (value: string) => {
    if (value === '') {
      handleInputChange('amount', value);
      return;
    }
    if (validateNumber(value, 9, 2)) {
      handleInputChange('amount', value);
    }
  };

  // ---------- TopBar Actions ----------
  const handleAction = useCallback(
    (action: string) => {
      switch (action) {
        case 'Add':
          setMode(MODES.ADD);
          dispatch(resetForm());
          break;
        case 'Edit':
          setMode(MODES.EDIT);
          break;
        case 'Delete':
          if (mode === MODES.BROWSE && formData.docId) {
            setModifyModal(true);
          }
          break;
        case 'Print':
          // Handle print
          break;
        case 'Save':
          if (formData.docId) {
            setModifyModal(true);
          } else {
            setContent('save the collection record');
            setOpenCloseModal(true);
          }
          break;
        case 'Cancel':
          setMode(MODES.BROWSE);
          dispatch(resetForm());
          break;
      }
    },
    [formData.docId, mode]
  );

  // ---------- Modal Actions ----------
  // const handleModalConfirm = async () => {
  //   setOpenCloseModal(false);

  //   switch (content) {
  //     case 'save':
  //       await handleSave();
  //       break;
  //     case 'delete':
  //       await handleDelete();
  //       break;
  //     case 'cancel':
  //       dispatch(resetForm());
  //       break;
  //   }
  // };

  const handleCloseModal = async (state: boolean) => {
    if (state === false) {
      setOpenCloseModal(false);
    } else {
      if (content === 'save the collection record') {
        await handleSave();
      }
      setOpenCloseModal(false);
    }
  };

  const validateForm = (): boolean => {
    const errors: Record<string, string> = {};

    if (!formData.vDate) errors.collectionDate = 'Collection Date is required';
    if (!selectedEmployee) errors.employee = 'Employee is required';
    if (!formData.amount || parseFloat(formData.amount) <= 0)
      errors.amount = 'Amount must be greater than 0';
    if (!formData.paymentModeCode)
      errors.collectionMode = 'Collection Mode is required';

    if (isBankMode) {
      if (!formData.chqNo)
        errors.instrumentNo = 'Instrument No. is required for bank payment';
      if (!formData.chqDate)
        errors.instrumentDate = 'Instrument Date is required for bank payment';
    }

    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSave = async () => {
    if (!validateForm()) {
      dispatch(setError('Please fill all mandatory fields'));
      return;
    }

    dispatch(setIsLoading(true));

    const savePayload: SaveRecordRequest = createSaveRecordRequest({
      docId: formData?.docId || null,
      vType: formData?.vType || null,
      vno: formData?.vno || null,
      recIdPrefix: formData?.recIdPrefix || null,
      recId: formData?.recId || null,
      vPrefix: formData?.vPrefix || null,
      vDate: String(convertDateToUnixTimestamp(formData.vDate)),
      employeeCode:
        formData.employeeCode || selectedEmployee?.employeeCode || '',
      departmentCode:
        formData.departmentCode || selectedEmployee?.departmentCode || '',
      remark: formData.remark || '',
      amount: formData.amount || '',
      paymentModeCode: formData.paymentModeCode || '',
      paymentModeName: formData.paymentModeName || '',
      bankName: formData?.bankName || '',
      chqNo: formData.chqNo || '',
      chqDate: formData.chqDate
        ? String(convertDateToUnixTimestamp(formData.chqDate))
        : '',
      uName: formData?.uName || null,
      preparedBy: formData?.preparedBy || null,
      preparedDt: formData?.preparedDt || null,
      siteCode: formData?.siteCode || null,
      approvedBy: formData?.approvedBy || null,
      approvalDateTime: formData?.approvalDateTime || null,
      wtaCode: formData?.wtaCode || null,
      transferDt: formData?.transferDt || null,
      u_EntDt_LatestLine: formData?.u_EntDt_LatestLine || null,
      preparedByIP: formData?.preparedByIP || null,
      preparedInfo: formData?.preparedInfo || null,
      modifiedInfo: formData?.modifiedInfo || null,
      modifyReasonMdlDTO: formData.modifyReasonMdlDTO || {
        keyCode: '',
        keyValue: '',
        mode: mode === MODES.EDIT ? 'EDIT' : 'NEW',
        remark: '',
        lstCancelReason: null,
      },

      // docId: formData.docId || null,
      // vDate: String(convertDateToUnixTimestamp(formData.vDate)),
      // employeeCode:
      //   formData.employeeCode || selectedEmployee?.employeeCode || '',
      // departmentCode:
      //   formData.departmentCode || selectedEmployee?.departmentCode || '',
      // remark: formData.remark || '',
      // amount: formData.amount || '',
      // bankName: formData.bankName || '',
      // paymentModeCode: formData.paymentModeCode || '',
      // paymentModeName: formData.paymentModeName || '',
      // chqNo: formData.chqNo || '',
      // chqDate: formData.chqDate
      //   ? String(convertDateToUnixTimestamp(formData.chqDate))
      //   : '',
      // u_EntDt_LatestLine: formData?.u_EntDt_LatestLine,
      // preparedBy: formData?.preparedBy,
      // preparedDt: formData?.preparedDt,
      // modifiedInfo: formData?.modifiedInfo,
      // preparedInfo: formData?.preparedInfo,
      // vno: formData?.vno,
      // recIdPrefix: formData?.recIdPrefix,
      // recId: formData?.recId,

      // modifyReasonMdlDTO: formData.modifyReasonMdlDTO || {
      //   keyCode: '',
      //   keyValue: '',
      //   mode: mode === MODES.EDIT ? 'EDIT' : 'NEW',
      //   remark: '',
      //   lstCancelReason: null,
      // },
    });

    try {
      const result = await saveLoanRecord(savePayload, config);
      if (typeof result === 'object' && result !== null && 'status' in result) {
        if (result?.status === 'success') {
          setMode(MODES.BROWSE);
          dispatch(resetForm());
          setModifyModal(false);
          showToast('success', 'Salary Advance collection saved successfully.');
        }
        if (result.status === 'fail') {
          const errorMessage = result?.error?.[0];
          showToast('error', errorMessage || '');
        }
      }
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to save collection record'));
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
          // dispatch(resetForm());
          setMode(MODES.BROWSE);
          setModifyModal(false);
          showToast('success', 'Collection record deleted successfully.');
        }
        if (response.status === 'fail') {
          const errorMessage = response?.error?.[0];
          showToast('error', errorMessage || '');
        }
      }
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to delete collection record'));
    } finally {
      dispatch(setIsLoading(false));
    }
  };

  // ---------- Search Function ----------
  const moveRec = async (docId: string) => {
    dispatch(setIsLoading(true));

    try {
      const record = await getMoveRecord(docId, config);
      if (record && typeof record === 'object' && 'docId' in record) {
        const moveData = record as MoveRecordData;
        setSelectedRow(moveData?.docId);

        // Map API response to form data structure
        const formData: Partial<SalaryAdvanceCollectionFormData> = {
          docId: moveData.docId,
          vType: moveData.vType,
          vno: moveData.vno,
          recIdPrefix: moveData.recIdPrefix,
          recId: moveData.recId,
          vPrefix: moveData.vprefix,
          vDate: moveData.vDate || '',
          employeeCode: moveData.employeeCode,
          departmentCode: moveData.departmentCode,
          remark: moveData.remark,
          amount: String(Number(moveData.amount).toFixed(2)),
          bankName: moveData.bankName,
          paymentModeCode: moveData.paymentModeCode,
          paymentModeName: moveData.paymentModeName,
          chqNo: moveData.chqNo,
          chqDate: moveData.chqDate,
          clgDate: moveData.clgDate,
          clgRemark: moveData.clgRemark,
          uName: moveData.uname,
          preparedBy: moveData.preparedBy,
          preparedDt: moveData.preparedDt,
          siteCode: moveData.siteCode,
          approvedBy: moveData.approvedBy,
          approvalDateTime: moveData.approvalDateTime,
          wtaCode: moveData.wtaCode,
          transferDt: moveData.transferDt,
          u_EntDt_LatestLine: moveData.u_EntDt_LatestLine,
          preparedByIP: moveData.preparedByIP,
          preparedInfo: moveData.preparedInfo,
          modifiedInfo: moveData.modifiedInfo,
          modifyReasonMdlDTO: moveData.modifyReasonMdlDTO,
        };

        dispatch(setFormData(formData));

        // Create employee detail object
        const employeeData: EmployeeDetail = {
          manualCode: moveData.manualCode,
          employeeCode: moveData.employeeCode,
          employeeName: moveData.employeeName,
          departmentCode: moveData.departmentCode,
          departmentName: moveData.departmentName,
        };

        dispatch(setSelectedEmployee(employeeData));
      }

      setIsSearchModalOpen(false);
      setMode(MODES.BROWSE);
    } catch (err: any) {
      dispatch(setError(err.message || 'Failed to fetch collection record'));
    } finally {
      dispatch(setIsLoading(false));
    }
  };

  const fetchRowsForSearch = async (payload: any, config: any) => {
    try {
      const response = await findLoanRecords(payload, config);

      // Handle both array and paginated response
      let data: FindRecord[] = [];
      let totalCount = 0;

      if (Array.isArray(response)) {
        data = response;
        totalCount = response.length;
      } else if (response && 'data' in response) {
        data = response.data;
        totalCount = response.totalCount;
      }

      return {
        data,
        totalCount,
      };
    } catch (error) {
      console.error('Search failed:', error);
      return { data: [], totalCount: 0 };
    }
  };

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
      // console.log(id);
      const code =
        typeof id === 'string' || typeof id === 'number'
          ? id.toString()
          : formData.docId || '';
      if (code) {
        const response = await getModifyReasonDetails(code, config);

        let details: ModifyReasonDetail[] = [];
        if (Array.isArray(response)) {
          details = response;
        } else if (response && 'data' in response) {
          details = response.data;
        }

        const mappedData = details.map((item, index) => ({
          id: String(index + 1),
          reason: item?.modifyReason || '',
          remark: item?.remark || '',
          mode: item?.mode || '',
          dateTime: item?.dateTime || '',
          userName: item?.userName || '',
          accountUnit: item.siteSName || '',
        }));
        setModifyHistory(mappedData);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchModifyReasons = async () => {
    try {
      const res = await getModifyReasons(config);
      let reasons: ModifyReasonOption[] = [];

      if (Array.isArray(res)) {
        reasons = res;
      } else if (res && 'data' in res) {
        reasons = res.data;
      }

      setModifyReasons(reasons);
    } catch {
      setModifyReasons([]);
    }
  };

  const handleModifyChange = (data: any) => {
    const modifyData: ModifyReasonMdlDTO = {
      keyCode: data.reason?.code || '',
      keyValue: data.reason?.name || '',
      remark: data?.remark || '',
      mode: mode === MODES.EDIT ? 'EDIT' : 'DELETE',
      lstCancelReason: null,
    };
    dispatch(
      setFormData({
        modifyReasonMdlDTO: modifyData,
      })
    );
  };

  // ---------- Render ----------
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DmBox
        sx={{ flexGrow: 1, backgroundColor: '#f5f7fa', minHeight: '100vh' }}
      >
        {isLoading && (
          <LinearProgress
            sx={{ position: 'fixed', top: 0, left: 0, right: 0, zIndex: 9999 }}
          />
        )}

        <DmTopBar
          title="Salary Advance Collection"
          mode={mode as ModeType}
          onAction={handleAction}
          onSearchClick={() => setIsSearchModalOpen(true)}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
        />

        {error && (
          <Alert
            severity="error"
            sx={{ mx: 2, mt: 2 }}
            onClose={() => {
              dispatch(setError(null));
            }}
          >
            {error}
          </Alert>
        )}

        <Container maxWidth="lg" sx={{ mt: 3, pb: 4 }}>
          <Paper
            elevation={3}
            sx={{
              borderRadius: 3,
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              height: '80vh',
              display: 'flex', // Add this
              flexDirection: 'column', // Add this
            }}
          >
            <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={2}>
                    <DatePicker
                      label="Collection Date"
                      value={formData.vDate ? dayjs(formData.vDate) : null}
                      onChange={(value) => handleDateChange('vDate', value)}
                      disabled={isDisabled}
                      format="DD-MMM-YYYY"
                      slotProps={{
                        textField: {
                          size: 'small',
                          fullWidth: true,
                          variant: 'outlined',
                          required: true,
                          error: !!validationErrors.collectionDate,
                          helperText: validationErrors.collectionDate,
                        },
                      }}
                    />
                  </Grid>

                  {/* Collection Number */}
                  <Grid item xs={12} md={2}>
                    <DmTextfield
                      fullWidth
                      size="small"
                      label="Collection Number"
                      value={formData.recId || ''}
                      disabled
                      variant="outlined"
                      InputProps={{ readOnly: true }}
                      sx={{
                        '& .MuiOutlinedInput-root': {
                          backgroundColor: '#f8fafc',
                        },
                      }}
                    />
                  </Grid>

                  {/* Employee Code */}
                  <Grid item xs={12} md={2}>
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
                        },
                      }}
                    />
                  </Grid>

                  {/* Employee Selection */}
                  <Grid item xs={12} md={6}>
                    <DmMultiHelp<EmployeeDetail>
                      value={selectedEmployee?.employeeName || ''}
                      setValue={handleEmployeeChange}
                      label="Employee"
                      required
                      columns={employeeColumns}
                      rows={employeeSearchResults}
                      setRows={(rows) => {
                        // console.log('rows', rows);
                        dispatch(setSearchResults(rows as EmployeeDetail[]));
                      }}
                      setSelectedRow={handleEmployeeChange}
                      fetchRows={fetchEmployeeRows}
                      pageSize={6}
                      disabled={isDisabled}
                      // error={!!validationErrors.employee}
                      helperText={validationErrors.employee}
                      idField="employeeCode"
                      displayField="employeeName"
                    />
                  </Grid>

                  {/* Department */}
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
                        },
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <DmTextfield
                      fullWidth
                      size="small"
                      label="Amount"
                      value={formData.amount || ''}
                      disabled={isDisabled}
                      onChange={(e) => handleAmountChange(e.target.value)}
                      variant="outlined"
                      required
                      error={!!validationErrors.amount}
                      helperText={validationErrors.amount}
                      sx={{
                        '& .MuiInputBase-input': {
                          textAlign: 'right',
                        },
                      }}
                    />
                  </Grid>

                  {/* Collection Mode */}
                  <Grid item xs={12} md={3}>
                    <DmAutocomplete
                      options={collectionModeOptions}
                      size="small"
                      getOptionLabel={(option) => option.name}
                      value={
                        collectionModeOptions.find(
                          (option) => option.code === formData.paymentModeCode
                        ) || null
                      }
                      onChange={(_, newValue) => {
                        handleInputChange(
                          'paymentModeCode',
                          newValue?.code || ''
                        );
                        handleInputChange(
                          'paymentModeName',
                          newValue?.name || ''
                        );
                      }}
                      fullWidth
                      disabled={isDisabled}
                      textFieldProps={{
                        label: 'Collection Mode',
                        variant: 'outlined',
                        required: true,
                        error: !!validationErrors.collectionMode,
                        helperText: validationErrors.collectionMode,
                      }}
                    />
                  </Grid>

                  {/* Bank-related fields - conditionally shown */}
                  {isBankMode && (
                    <>
                      <Grid item xs={12} md={3}>
                        <DmTextfield
                          fullWidth
                          size="small"
                          label="Bank Name"
                          value={formData.bankName || ''}
                          disabled={isDisabled}
                          onChange={(e) =>
                            handleInputChange('bankName', e.target.value)
                          }
                          variant="outlined"
                          error={!!validationErrors.bankName}
                          helperText={validationErrors.bankName}
                          inputProps={{ maxLength: 35 }}
                        />
                      </Grid>

                      <Grid item xs={12} md={3}>
                        <DmTextfield
                          fullWidth
                          size="small"
                          label="Instrument No."
                          value={formData.instrumentNo || formData.chqNo || ''}
                          disabled={isDisabled}
                          onChange={(e) => {
                            handleInputChange('instrumentNo', e.target.value);
                            handleInputChange('chqNo', e.target.value);
                          }}
                          variant="outlined"
                          required={isBankMode}
                          error={!!validationErrors.instrumentNo}
                          helperText={validationErrors.instrumentNo}
                          inputProps={{ maxLength: 40 }}
                        />
                      </Grid>

                      <Grid item xs={12} md={3}>
                        <DatePicker
                          label="Instrument Date"
                          value={
                            formData.chqDate ? dayjs(formData.chqDate) : null
                          }
                          onChange={(value) =>
                            handleDateChange('chqDate', value)
                          }
                          disabled={isDisabled}
                          format="DD-MMM-YYYY"
                          slotProps={{
                            textField: {
                              size: 'small',
                              fullWidth: true,
                              variant: 'outlined',
                              required: isBankMode,
                              error: !!validationErrors.instrumentDate,
                              helperText: validationErrors.instrumentDate,
                            },
                          }}
                        />
                      </Grid>
                    </>
                  )}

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

                  {/* Additional fields if needed */}
                  {/* {formData.clgRemark && (
                    <Grid item xs={12}>
                      <DmTextfield
                        fullWidth
                        size="small"
                        label="Clearing Remark"
                        value={formData.clgRemark}
                        disabled
                        variant="outlined"
                        InputProps={{ readOnly: true }}
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            backgroundColor: '#f8fafc',
                          },
                        }}
                      />
                    </Grid>
                  )} */}
                </Grid>
              </LocalizationProvider>
            </Box>
            <DmFooter
              showPrepared={true}
              showModified={hasData}
              showApproved={false}
              preparedData={footerData.prepared}
              modifiedData={footerData.modified}
              compact={true} // Enable compact mode
              sx={{
                borderTop: '1px solid #34495E',
                backgroundColor: '#2C3E50',
                flexShrink: 0,
                display: 'flex',
                justifyContent: 'space-between', // This will push items to the edges
                alignItems: 'center',
              }}
            />
          </Paper>
        </Container>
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
        modalTitle={'Search Salary Advance Collections'}
        isSelect={false}
        selectLinkedUserClick={(row: any) => {
          if (!Array.isArray(row)) {
            moveRec(row?.docId);
          }
        }}
        sortfield={'recId'}
        fetchRows={fetchRowsForSearch}
        getRowId={(row) => row.docId}
        config={config}
        idField={'recId'}
        headerName="Collection No."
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

export default SalaryAdvanceCollection;
