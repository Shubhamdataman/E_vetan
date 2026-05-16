import React, { useCallback, useEffect, useRef, useState } from 'react';
import { MODES, ModeType } from '../../../components/ENUMS-TS';
import {
  CssBaseline,
  Grid,
  Paper,
  ThemeProvider,
  Typography,
  Box,
  Alert,
  LinearProgress,
  Button,
  TextFieldVariants,
} from '@mui/material';
import { theme } from '../utils';
import {
  DmBox,
  DmTopBar,
  DmConfirmationModal,
  DmAutocomplete,
  DmTextfield,
  DmAutosizeTextarea,
  DmSearchModal,
  ModifyReason,
  showToast,
  DmFooter,
  useAuthContext,
  convertDateToUnixTimestamp,
  DmPagingAutocomplete,
  findMenuItem,
} from '@dataman-erp/shared-ts';
import { useDispatch, useSelector } from 'react-redux';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs, { Dayjs } from 'dayjs';

import {
  getDepartments,
  getEmployees,
  createSalaryForEmployee,
  createSalaryForAll,
  saveRecord,
  findRecords,
  moveRec as getMoveRecord,
  deleteRecord,
  getModifyReasonDetails,
  Department,
  Employee,
  SalaryHeader,
  CreateSalaryRequest,
  ModifyReasonOption,
  ModifyReasonDetail,
  FindRecord,
  ApiConfig,
  PaginatedRequest,
  getOtherAllowCaption,
  getOtherDeductionCaption,
  ModifyReasonMdlDTO,
  getModifyReason,
} from '../../../services/SalaryProcessApis/api';

import SalaryTable from './SalaryTable';

// Redux slice
import {
  updateFormData,
  setFormDataFromApiResponse,
  resetFormData,
  updateSalaryListItem,
  setDepartments,
  setEmployees,
  setSelectedDepartment,
  salaryProcessSetSelectedEmployee,
  setLoading,
  salaryProcessSetError,
  selectFormData,
  selectSalaryList,
  selectHasData,
  selectDepartments,
  selectEmployees,
  selectSelectedDepartment,
  selectSelectedEmployee,
  selectIsLoading,
  selectError,
} from '@dataman-erp/redux_states_ts';
import { useDmContext } from '@dataman-erp/shared';
import { useLocation } from 'react-router-dom';

// ─────────────────────────────────────────────────────────────────────────────
// Shared style constants
// ─────────────────────────────────────────────────────────────────────────────

export const FIELD_SX = {
  '& .MuiInputLabel-root': {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '0.74rem',
    fontWeight: 500,
    color: '#b2b5bd',
    '&.Mui-focused': { color: '#4F46E5' },
    '&.Mui-error': { color: '#DC2626' },
    '&.Mui-disabled': { color: '#94A3B8 !important' },
  },
  '& .MuiInputBase-root': {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '0.76rem',
    fontWeight: 400,
    borderRadius: '8px',
    transition: 'box-shadow 0.2s, background 0.2s',
    color: '#b2b5bd',
    '&:not(.Mui-disabled)': {
      backgroundColor: '#FFFFFF',
      '& input': { WebkitTextFillColor: '#0F172A' },
      '& textarea': { WebkitTextFillColor: '#0F172A' },
    },
    '&.Mui-focused:not(.Mui-disabled)': {
      boxShadow: '0 0 0 3px rgba(79,70,229,0.13)',
    },
    '&.Mui-disabled': {
      backgroundColor: '#F1F5F9',
      color: '#94A3B8 !important',
      fontStyle: 'italic',
      cursor: 'not-allowed',
      '& input': { WebkitTextFillColor: '#94A3B8' },
    },
  },
  '& .MuiOutlinedInput-root': {
    '& fieldset': {
      borderColor: 'rgba(79,70,229,0.22)',
      transition: 'border-color 0.2s',
    },
    '&:hover:not(.Mui-disabled) fieldset': { borderColor: '#4F46E5' },
    '&.Mui-focused fieldset': { borderColor: '#4F46E5', borderWidth: '1.5px' },
    '&.Mui-error fieldset': { borderColor: '#DC2626' },
    '&.Mui-disabled fieldset': {
      borderColor: '#CBD5E1 !important',
      borderStyle: 'dashed',
    },
  },
  '& .MuiAutocomplete-endAdornment .MuiSvgIcon-root': {
    transition: 'color 0.2s',
  },
  '& .Mui-disabled .MuiAutocomplete-endAdornment .MuiSvgIcon-root': {
    color: '#CBD5E1',
  },
};

export const dpSlot = (extra = {}) => ({
  textField: {
    size: 'small' as const,
    fullWidth: true,
    variant: 'outlined' as TextFieldVariants,
    sx: FIELD_SX,
    ...extra,
  },
});

// ─────────────────────────────────────────────────────────────────────────────
// Component
// ─────────────────────────────────────────────────────────────────────────────
type MonthOption = {
  label: string;
  value: Dayjs;
  fromDate: Dayjs;
  toDate: Dayjs;
};
const SalaryProcess = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;

  const dispatch = useDispatch();
  const { token } = useAuthContext();

  // Redux state
  const formData = useSelector(selectFormData);
  const salaryList = useSelector(selectSalaryList);
  const hasData = useSelector(selectHasData);
  const departments = useSelector(selectDepartments);
  const employees = useSelector(selectEmployees);
  const selectedDepartment = useSelector(selectSelectedDepartment);
  const selectedEmployee = useSelector(selectSelectedEmployee);
  const isLoading = useSelector(selectIsLoading);
  const error = useSelector(selectError);

  // Local UI state (not worth putting in Redux)
  const [mode, setMode] = useState<ModeType>(MODES.BROWSE);
  const [modifyModal, setModifyModal] = useState(false);
  const [openCloseModal, setOpenCloseModal] = useState(false);
  const [content, setContent] = useState('');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [modifyHistory, setModifyHistory] = useState<any[]>([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [modifyReasons, setModifyReasons] = useState<ModifyReasonOption[]>([]);
  const [selectedRow, setSelectedRow] = useState('');

  const [otherAllowCaptions, setOtherAllowCaptions] = useState<
    Record<string, string>
  >({});
  const [otherDedCaptions, setOtherDedCaptions] = useState<
    Record<string, string>
  >({});

  const config: ApiConfig = { headers: { Authorization: token || '' } };

  const isDisabled = mode === MODES.BROWSE;
  const formDataRef = useRef(formData);
  const hasSalaryData = formData.salaryList.length > 0;
  useEffect(() => {
    formDataRef.current = formData;
    // console.log('formDataINUseEffect', formData);
    // console.log('hasSalaryData', hasSalaryData);
  }, [formData, hasSalaryData]);

  const footerData = {
    prepared: {
      label: 'Prepared By & Date',
      value: formData.preparedInfo || '',
    },
    modified: {
      label: 'Modified By & Date',
      value: formData.modifiedInfo || '',
    },
    approved: { label: 'Approved By & Date', value: formData.approvedby || '' },
  };

  const searchColumns = [
    { field: 'recid', headerName: 'Salary No.', flex: 1 },
    { field: 'v_date', headerName: 'Date', flex: 1 },
    { field: 'fromdate', headerName: 'From Date', flex: 1 },
    { field: 'todate', headerName: 'To Date', flex: 1 },
    { field: 'preparedby', headerName: 'Prepared By', flex: 1 },
    { field: 'remark', headerName: 'Remark', flex: 1 },
  ];

  // ── API helpers ────────────────────────────────────────────────────────────

  const getDefaultValues = async () => {
    try {
      const allowancesRes = await getOtherAllowCaption(config);
      const allowData = Array.isArray(allowancesRes)
        ? allowancesRes[0]
        : (allowancesRes as any)?.data?.[0];

      if (allowData) {
        setOtherAllowCaptions({
          other1allowamt: allowData.hr_other1allowcaption || '',
          other2allowamt: allowData.hr_other2allowcaption || '',
          other3allowamt: allowData.hr_other3allowcaption || '',
          other4allowamt: allowData.hr_other4allowcaption || '',
          other5allowamt: allowData.hr_other5allowcaption || '',
        });
      }

      const deductionRes = await getOtherDeductionCaption(config);
      const dedData = Array.isArray(deductionRes)
        ? deductionRes[0]
        : (deductionRes as any)?.data?.[0];

      if (dedData) {
        setOtherDedCaptions({
          other1dedamt: dedData.hr_other1dedcaption || '',
          other2dedamt: dedData.hr_other2dedcaption || '',
        });
      }
    } catch (error) {
      console.error('Error in getDefaultValues function', error);
    }
  };

  const fetchDepartments = async () => {
    // console.log('fetchDepartments~~~~~called');
    try {
      const response = await getDepartments(config);
      // console.log('fetchDepartments', response);
      if (response && Array.isArray(response))
        dispatch(setDepartments(response));
    } catch (e) {
      console.error('Failed to fetch departments:', e);
    }
  };

  const fetchEmployees = async (params: {
    search: string;
    page: number;
    pageSize: number;
  }) => {
    const { search, page, pageSize } = params;
    const payload = {
      filters: [
        {
          field: 'name',
          operator: 'beginsWith',
          value: search,
          dataType: 'string',
        },
      ],
      sort: [
        {
          field: 'name',
          order: 'asc' as const,
        },
      ],
      page: String(page),
      size: String(pageSize),
    };
    try {
      if (selectedDepartment?.subcode) {
        const response = await getEmployees(
          config,
          selectedDepartment?.subcode,
          payload
        );
        // console.log('getEmployees', response);
        if (response && Array.isArray(response)) {
          return {
            data: response,
            totalCount: response.length,
          };
        }
      } else {
        console.error('Department Not Selected');
      }
    } catch (e) {
      console.error('Failed to fetch employees:', e);
    }
    return { data: [], totalCount: 0 };
  };

  // ── Handlers ───────────────────────────────────────────────────────────────

  const handleDepartmentChange = (department: Department | null) => {
    // console.log('handleDepartmentChange', department);
    dispatch(setSelectedDepartment(department));
    // if (department) fetchEmployees(department.subcode);
  };

  // const handleEmployeeChange = (employee: Employee | null) => {
  //   dispatch(salaryProcessSetSelectedEmployee(employee));
  // };

  const handleDateChange = (
    field: 'vdate' | 'fromdate' | 'todate',
    value: Dayjs | null
  ) => {
    const formatted = value ? value.format('YYYY-MM-DD') : '';
    // Keep both the UI alias and the real SalaryHeader field in sync
    const apiFieldMap: Record<string, keyof typeof formData> = {
      vdate: 'v_date',
      fromdate: 'fromdate',
      todate: 'todate',
    };
    dispatch(
      updateFormData({ [field]: formatted, [apiFieldMap[field]]: formatted })
    );
  };

  // ── TopBar actions ─────────────────────────────────────────────────────────

  const handleAction = (action: string) => {
    switch (action) {
      case 'Add':
        setMode(MODES.ADD);
        dispatch(resetFormData());
        fetchDepartments();
        getDefaultValues();
        // fetchEmployees();
        break;
      case 'Edit':
        setMode(MODES.EDIT);
        // fetchDepartments();
        getDefaultValues();
        break;
      case 'Delete':
        setContent('delete the salary record');
        setOpenCloseModal(true);
        break;
      case 'Print':
        break;
      case 'Save':
        if (formData.docid !== undefined && formData.docid !== null) {
          setModifyModal(true);
        } else {
          setContent('process the salary');
          setOpenCloseModal(true);
        }
        break;
      case 'Cancel':
        setMode(MODES.BROWSE);
        dispatch(resetFormData());
        break;
    }
  };
  //   [formData.docid, mode]
  // );

  // ── Process salary ─────────────────────────────────────────────────────────

  const handleProcessSalary = async () => {
    if (!formData.fromdate || !formData.todate || !formData.departmentcode) {
      dispatch(
        salaryProcessSetError(
          'Please fill all required fields: Month, Department'
        )
      );
      return;
    }

    dispatch(setLoading(true));
    dispatch(salaryProcessSetError(null));

    try {
      const payload: CreateSalaryRequest = {
        departmentcode: formData.departmentcode,
        fromdate: formData.fromdate,
        todate: formData.todate,
        remark: formData.remark,
        vdate: formData.vdate,
      };

      let res: any;

      if (selectedEmployee?.subcode) {
        res = await createSalaryForEmployee(
          selectedEmployee.subcode,
          payload,
          config
        );
      } else {
        res = await createSalaryForAll(payload, config);
      }


      console.log("API RES =>", res);

      // ✅ SUCCESS CASE
      if (res?.status === 'success') {
        const firstSuccess = res?.info?.[0];

        const message = firstSuccess
          ? `${firstSuccess.description}`
          : 'Salary processed successfully';

        showToast('success', message);

        // data set
        if (res?.data) {
          dispatch(
            setFormDataFromApiResponse({
              header: res.data,
              departmentName: selectedDepartment?.departmentName ?? '',
            })
          );
        }

      }

      // ❌ ERROR CASE
      if (res?.status === 'fail') {
        const firstError = res?.error?.[0];

        const message = firstError
          ? `${firstError?.code} - ${firstError?.description}`
          : 'Something went wrong';

        showToast('error', message);

      }

    } catch (err: any) {
      dispatch(
        salaryProcessSetError(err.message || 'Failed to process salary')
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  // ── Move Record (search select) ────────────────────────────────────────────

  const handleMoveRec = async (docId: string) => {
    dispatch(setLoading(true));
    try {
      const record = await getMoveRecord(docId, config);
      // console.log('handleMoveRec', record);
      // const { departmentcode, fromdate, v_date,todate, ...record} = record;
      // const deparmentName = departments.find((item) => record.departmentcode === item.subcode)?.departmentName;

      if (record && 'salaryList' in record) {
        const { departmentcode, fromdate, todate, v_date } = record;
        const deparment =
          departments.find((item) => departmentcode === item.subcode) ?? null;
        // console.log('first', deparment);
        dispatch(setSelectedDepartment(deparment));
        const formatDate = (dateStr: string): string => {
          if (!dateStr) return '';
          const date = new Date(dateStr);
          const day = String(date.getDate()).padStart(2, '0');
          const month = date.toLocaleString('en-US', { month: 'short' }); // "Jan"
          const year = date.getFullYear();
          return `${day}${month}${year}`;
        };
        dispatch(
          setFormDataFromApiResponse({
            header: {
              ...record,
              fromdate: fromdate, // "01Jan2026"
              todate: todate,
              vdate: v_date, // "31Jan2026"
              v_date: v_date, // "31Jan2026"
            } as SalaryHeader,
            departmentName: deparment?.departmentName,
          })
        );

        // dispatch(
        //   setFormDataFromApiResponse({
        //     header: record as SalaryHeader,
        //     departmentName: '',
        //   })
        // );
        setIsSearchModalOpen(false);
        setMode(MODES.BROWSE);
      }
    } catch (err: any) {
      dispatch(
        salaryProcessSetError(err.message || 'Failed to fetch salary record')
      );
    } finally {
      dispatch(setLoading(false));
    }
  };

  const fetchRowsForSearch = async (payload: any, cfg: any) => {
    try {
      const response = await findRecords(payload, cfg ?? config);
      if (response && Array.isArray(response)) {
        return {
          data: response as FindRecord[],
          totalCount: (response as FindRecord[]).length,
        };
      }
      // Handle ApiResponse wrapper
      const apiRes = response as any;
      if (apiRes?.data) {
        return {
          data: apiRes.data as FindRecord[],
          totalCount: apiRes.totalCount ?? apiRes.data.length,
        };
      }
      return { data: [], totalCount: 0 };
    } catch (e) {
      console.error('Search failed:', e);
      return { data: [], totalCount: 0 };
    }
  };

  // ── Delete ─────────────────────────────────────────────────────────────────

  const handleDelete = async () => {
    if (!formData.docid) return;
    if (!formData.modifyReasonMdlDTO) {
      dispatch(salaryProcessSetError('Modify reason is required for deletion'));
      return;
    }
    dispatch(setLoading(true));

    const deleteReason: ModifyReasonMdlDTO = formData.modifyReasonMdlDTO;

    try {
      const deleteRes = await deleteRecord(
        formData.docid,
        deleteReason,
        config
      );
      // console.log('deleteRes', deleteRes);
      if (typeof deleteRes === 'object' && deleteRes?.status === 'success') {
        dispatch(resetFormData());
        setMode(MODES.BROWSE);
        setModifyModal(false);
        showToast('success', 'Salary record deleted successfully.');
      } else {
        const errMsg =
          typeof deleteRes === 'object' &&
            Array.isArray(deleteRes?.error) &&
            typeof (deleteRes?.error?.[0] as any)?.description === 'string'
            ? (deleteRes.error[0] as any).description
            : 'Unable to delete due to some error occured.!';
        showToast('error', errMsg);
      }
    } catch (err: any) {
      dispatch(
        salaryProcessSetError(err.message || 'Failed to delete salary record')
      );
    } finally {
      dispatch(setLoading(false));
      setModifyModal(false);
    }
  };

  // Helper function to conditionally convert date to timestamp
  const convertIfNeeded = (dateValue: any) => {
    if (!dateValue) return dateValue;

    // Check if it's already a Unix timestamp (numeric string)
    const numValue = Number(dateValue);
    if (!isNaN(numValue) && numValue > 0 && numValue < 4102444800) {
      // Up to year 2100
      return String(dateValue); // Keep as is
    }

    // Otherwise convert to timestamp
    return String(convertDateToUnixTimestamp(dateValue));
  };

  // ── Save ───────────────────────────────────────────────────────────────────

  const handleSave = async () => {
    // console.log('handleSave', formDataRef.current);
    if (!hasSalaryData) {
      // console.log('handleSave', hasSalaryData);
      showToast('error', 'No salary data available to save');
      return;
    }

    dispatch(setLoading(true));
    try {
      const { departmentName, vdate, fromdate, todate, ...salaryHeader } =
        formDataRef.current;
      // const fromTimestamp = String(
      //   convertDateToUnixTimestamp(formData.fromdate)
      // );
      // const toTimestamp = String(convertDateToUnixTimestamp(formData.todate));
      // const v_dateTimestamp = String(
      //   convertDateToUnixTimestamp(formData.v_date)
      // );
      // const salaryHeaderWithDates = {
      //   ...salaryHeader,
      //   fromdate: fromTimestamp,
      //   todate: toTimestamp,
      //   v_date: v_dateTimestamp,
      // };

      const salaryHeaderWithDates = {
        ...salaryHeader,
        fromdate: formData.fromdate,
        todate: formData.todate,
        v_date: formData.v_date,
      };

      // console.log('payload', salaryHeader);
      const saveRes = await saveRecord(
        salaryHeaderWithDates as SalaryHeader,
        config
      );
      // console.log('handleSave', saveRes);
      if (typeof saveRes === 'object' && saveRes?.status === 'success') {
        setMode(MODES.BROWSE);
        dispatch(resetFormData());
        showToast('success', 'Salary record saved successfully!');
      } else if (typeof saveRes === 'object') {
        const errorItem = saveRes?.error?.[0] as any;
        const errorMsg =
          typeof errorItem === 'object' && errorItem?.description
            ? errorItem.description
            : 'An error occurred';
        showToast('error', errorMsg);
      }
    } catch (err: any) {
      console.log('errror', err);
      dispatch(
        salaryProcessSetError(err.message || 'Failed to save salary record')
      );
    } finally {
      dispatch(setLoading(false));
      setModifyModal(false);
    }
  };

  // ── Modal handlers ─────────────────────────────────────────────────────────

  const callModifyReasonHistoryApis = async (id: string | number) => {
    console.log('callModifyReasonHistoryApis ~~~called ');
    try {
      console.log('id', id);
      console.log('formData', formData.docid);
      const code = formData.docid;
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
      const res = await getModifyReason(config);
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

  const handleCloseModal = async (state: boolean) => {
    if (state === false) {
      setOpenCloseModal(false);
    } else {
      if (content === 'process the salary') {
        await handleSave();
      }
      if (content === 'delete the salary record') {
        if (mode === MODES.BROWSE && formData.docid) setModifyModal(true);
      }
      setOpenCloseModal(false);
    }
  };

  const handleModifyClose = () => setModifyModal(false);

  const handleModifyChange = (data: any) => {
    const modifyData: ModifyReasonMdlDTO = {
      keyCode: data.reason?.code || '',
      keyValue: data.reason?.name || '',
      remark: data?.remark || '',
      mode: mode === MODES.EDIT ? 'EDIT' : 'DELETE',
      lstCancelReason: null,
    };
    dispatch(updateFormData({ modifyReasonMdlDTO: modifyData }));
  };

  const handleModifySubmit = async () => {
    if (mode === MODES.BROWSE) {
      handleDelete();
      return;
    }
    await handleSave();
  };

  // ------
  // Dates
  // const minDate = dayjs().subtract(3, 'month').startOf('month');
  // const maxDate = dayjs();

  // const isCurrentMonth = (date: Dayjs | null) => {
  //   if (!date) return false;
  //   return date.isSame(dayjs(), 'month');
  // };
  const getLastMonths = (count = 3) => {
    const current = dayjs();
    const months = [];

    for (let i = 1; i <= count; i++) {
      const m = current.subtract(i, 'month');

      months.push({
        label: m.format('MMM YYYY'), // Feb 2026
        value: m, // full dayjs object
        fromDate: m.startOf('month'),
        toDate: m.endOf('month'),
      });
    }

    return months;
  };

  const monthOptions = getLastMonths(3);

  // ─────────────────────────────────────────────────────────────────────────
  // Render
  // ─────────────────────────────────────────────────────────────────────────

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

        <DmTopBar
          title="Salary Process"
          mode={mode as ModeType}
          onAction={handleAction}
          onSearchClick={() => {
            fetchDepartments();
            getDefaultValues();
            setIsSearchModalOpen(true);
          }}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={topBarPermission}
        />

        {error && (
          <Alert
            severity="error"
            sx={{ mx: 2, mt: 2 }}
            onClose={() => dispatch(salaryProcessSetError(null))}
          >
            {error}
          </Alert>
        )}

        <Box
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

            {/* Scrollable content */}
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
              <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
                <LocalizationProvider dateAdapter={AdapterDayjs}>
                  <Grid container spacing={3}>
                    {/* Month */}
                    <Grid item xs={12} md={3}>
                      {/* <DatePicker
                        label="Month"
                        value={
                          formData.fromdate ? dayjs(formData.fromdate) : null
                        }
                        onChange={(value) => {
                          if (value) {
                            handleDateChange(
                              'fromdate',
                              value.startOf('month')
                            );
                            handleDateChange('todate', value.endOf('month'));
                          }
                        }}
                        disabled={isDisabled || formData.docid ? true : false}
                        views={['year', 'month']}
                        openTo="month"
                        format="MMM-YYYY"
                        slotProps={dpSlot({ required: true })}
                        minDate={minDate}
                        maxDate={maxDate}
                        shouldDisableMonth={(date) => isCurrentMonth(date)}
                        slotProps={dpSlot({ required: true })}
                      /> */}
                      <DmAutocomplete
                        options={monthOptions}
                        size="small"
                        getOptionLabel={(option) => option.label}
                        value={
                          monthOptions.find(
                            (m) =>
                              dayjs(formData.fromdate).format('MMM YYYY') ===
                              m.label
                          ) || null
                        }
                        onChange={(e, newValue) => {
                          if (newValue) {
                            handleDateChange('fromdate', newValue.fromDate);
                            handleDateChange('todate', newValue.toDate);
                          }
                        }}
                        disabled={isDisabled || formData.docid ? true : false}
                        fullWidth
                        textFieldProps={{
                          label: 'Month',
                          placeholder: 'Select Month',
                          variant: 'outlined',
                          required: true,
                          sx: FIELD_SX,
                        }}
                      />
                    </Grid>

                    {/* Department */}
                    <Grid item xs={12} md={3}>
                      <DmAutocomplete
                        options={departments}
                        size="small"
                        getOptionLabel={(option) => option.departmentName || ''}
                        value={selectedDepartment}
                        onChange={(_, newValue) =>
                          handleDepartmentChange(newValue)
                        }
                        fullWidth
                        disabled={isDisabled || formData.docid ? true : false}
                        isOptionEqualToValue={(option, value) =>
                          option.subcode === value?.subcode
                        }
                        textFieldProps={{
                          label: 'Department',
                          variant: 'outlined',
                          required: true,
                          sx: FIELD_SX,
                        }}
                      />
                    </Grid>

                    {/* Employee */}
                    <Grid item xs={12} md={4}>
                      {/*    <DmAutocomplete
                        options={employees}
                        size="small"
                        getOptionLabel={(option) => option.employeeName || ''}
                        value={selectedEmployee}
                        onChange={(_, newValue) =>
                          handleEmployeeChange(newValue)
                        }
                        fullWidth
                        disabled={isDisabled}
                        isOptionEqualToValue={(option, value) =>
                          option.subcode === value?.subcode
                        }
                        textFieldProps={{
                          label: 'Employee',
                          variant: 'outlined',
                          sx: FIELD_SX,
                        }}
                      /> */}

                      <DmPagingAutocomplete
                        fetchOptions={fetchEmployees}
                        label="Employee"
                        placeholder="Search Employee"
                        value={selectedEmployee}
                        onChange={(_, v) => {
                          console.log('onChange', v);
                          const employee = Array.isArray(v) ? v[0] : v;
                          dispatch(
                            salaryProcessSetSelectedEmployee(employee ?? null)
                          );
                        }}
                        //  onChange={(_, val) => setSelectedUser(val as User | null)}
                        getOptionLabel={(opt) => opt?.name ?? ''}
                        isOptionEqualToValue={(a, b) =>
                          a?.subcode === b?.subcode
                        }
                        pageSize={10}
                        textFieldSx={FIELD_SX}
                        disabled={isDisabled || formData.docid ? true : false}
                        id="subcode"
                      />
                    </Grid>

                    {/* Process Date */}
                    <Grid item xs={12} md={2}>
                      <DatePicker
                        label="Process Date"
                        value={formData.vdate ? dayjs(formData.vdate) : null}
                        onChange={(value) => handleDateChange('vdate', value)}
                        disabled={isDisabled || formData.docid ? true : false}
                        format="DD-MMM-YYYY"
                        maxDate={dayjs()}
                        slotProps={dpSlot({ required: true })}
                      />
                    </Grid>

                    {/* Remark */}
                    <Grid item xs={12} md={6}>
                      <DmAutosizeTextarea
                        fullWidth
                        size="small"
                        label="Remark"
                        value={formData.remark}
                        disabled={isDisabled || formData.docid ? true : false}
                        onChange={(e) =>
                          dispatch(updateFormData({ remark: e.target.value }))
                        }
                        variant="outlined"
                        inputProps={{ maxLength: 250 }}
                        minRows={1}
                        maxRows={3}
                        autoExpand
                        sx={FIELD_SX}
                      />
                    </Grid>

                    {/* Voucher No. */}
                    <Grid item xs={12} md={3}>
                      <DmTextfield
                        fullWidth
                        size="small"
                        label="Voucher No."
                        value={formData.recid || ''}
                        disabled
                        variant="outlined"
                        InputProps={{ readOnly: true }}
                        sx={FIELD_SX}
                      />
                    </Grid>

                    {/* Process Button */}
                    <Grid item xs={12} md={3}>
                      <Button
                        fullWidth
                        variant="contained"
                        size="small"
                        onClick={handleProcessSalary}
                        disabled={
                          isLoading ||
                            isDisabled ||
                            !formData.fromdate ||
                            !formData.todate ||
                            !formData.departmentcode ||
                            !formData.vdate ||
                            formData.docid
                            ? true
                            : false
                        }
                        sx={FIELD_SX}
                      >
                        {isLoading ? 'Processing...' : 'Process Salary'}
                      </Button>
                    </Grid>
                  </Grid>
                </LocalizationProvider>
              </Box>

              {/* Salary Table */}
              {hasSalaryData && (
                <Box sx={{ px: 3, pb: 2 }}>
                  {/* <SalaryTable
                    salaryData={formData}
                    onUpdateSalaryItem={(empCode, updates) =>
                      dispatch(
                        updateSalaryListItem({ employeecode: empCode, updates })
                      )
                    }
                  /> */}
                  <SalaryTable
                    salaryData={formData}
                    otherAllowCaptions={otherAllowCaptions}
                    otherDedCaptions={otherDedCaptions}
                    onUpdateSalaryItem={(empCode, updates) =>
                      dispatch(
                        updateSalaryListItem({ employeecode: empCode, updates })
                      )
                    }
                    isDisabled={isDisabled}
                  />
                </Box>
              )}

              {!hasSalaryData && !isLoading && (
                <Box sx={{ mt: 8, textAlign: 'center', opacity: 0.5, pb: 4 }}>
                  <Typography variant="h6" color="textSecondary">
                    Adjust parameters above and click Process Salary to view
                    results.
                  </Typography>
                </Box>
              )}
            </Box>
            <DmFooter
              showPrepared={true}
              showModified={hasData}
              showApproved={false}
              preparedData={footerData.prepared}
              modifiedData={footerData.modified}
              compact={true}
              sx={{
                borderTop: '1px solid #34495E',
                backgroundColor: '#2C3E50',
                flexShrink: 0,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
              }}
            />
          </Paper>
        </Box>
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
        modalTitle="Search Salary Process"
        isSelect={false}
        selectLinkedUserClick={(row: any) => {
          if (!Array.isArray(row)) {
            // fetchDepartments();
            // getDefaultValues();
            handleMoveRec(row?.docid);
          }
        }}
        sortfield="recid"
        fetchRows={fetchRowsForSearch}
        getRowId={(row) => row.docid}
        config={config}
        idField="recid"
        headerName="Salary No."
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

export default SalaryProcess;
