import React, { useCallback, useEffect, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  CssBaseline,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Paper,
  TextField,
  ThemeProvider,
  Tooltip,
  Typography,
  useMediaQuery,
} from '@mui/material';
import {
  DmTextfield,
  showToast,
  DmSearchModal,
  DmConfirmationModal,
  encryptData,
  decryptData,
  // useAuthContext,
  getUnixTimestamp,
  DmPagingHelp,
  useMasterAutocomplete,
  DmTopBar,
  ModifyReason,
  convertDateToUnixTimestamp,
  useDmContext,
} from '@dataman-erp/shared';
import { useAuthContext, findMenuItem } from '@dataman-erp/shared-ts';
import { MODES } from '../../../components/ENUMS/index';

import CryptoJS from 'crypto-js';
import { theme } from '../EmployeeMaster/utils';

import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

import { HowToReg, InfoOutlined, Search } from '@mui/icons-material';
import { encodeQueryParamsToBase64 } from '../../../components/utils/base64Query';
import {
  fillAttendanceAPI,
  deleteAttendanceEntryMaster,
  getAllAttendanceEntryMaster,
  getDepartmentApi,
  getEnviroApi,
  getModifyHistoryApi,
  getModifyReasonsApi,
  saveAttendanceEntryMaster,
  getEmployeesApi,
  fillAttendanceSingleAPI,
  getSingleDetail,
  checkMissingAttendance,
} from '../../../services/MonthlyAttendanceApis';
import toast from 'react-hot-toast';
import { DataGrid } from '@mui/x-data-grid';
import NoRecordsOverlay from './NoRecordsOverlay';
import dummyAttendanceData from './dummyData';
import { useLocation } from 'react-router-dom';
import { useMonthlyAttendanceContext } from '@dataman-erp/contexts';
import StatusModal from './StatusModal';
import { AttendanceMissingPopup } from './AttendanceMissingPopup';
const MonthlyAttendanceEntry = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;
  const { token, authData, setAuthData } = useAuthContext();
  const [missingData, setMissingData] = useState(null);

  const [openLockPopup, setOpenLockPopup] = useState(false);
  const [attendanceStatus, setAttendanceStatus] = useState(0);
  const isAttendanceLocked = attendanceStatus === 1;

  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;
  const isMobile = useMediaQuery('(max-width:600px)');

  const { formData, setFormData } = useMonthlyAttendanceContext();
  const [attendanceMode, setAttendanceMode] = useState('ALL'); // ALL | SINGLE

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const showStatusModal = (message) => {
    setStatusMessage(message);
    setStatusModalOpen(true);
  };
  const handleModalClose = () => {
    setStatusModalOpen(false);
  };

  console.log('FD', formData);
  const [content, setContent] = useState('');

  const [mode, setMode] = useState(MODES.BROWSE);
  const isDisabled = mode === MODES.BROWSE;
  const [selectedRow, setSelectedRow] = useState('');
  const hasData = !!selectedRow;

  const isFillAttendanceDisabled =
    selectedRow || !formData.monthYear || !formData.department;
  const [searchText, setSearchText] = useState('');
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});

  const [historyRows, setHistoryRows] = useState([]);
  const [modifyOptions, setModifyOptions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [openCancelModel, setOpenCancelModal] = useState(false);

  const [attendanceData, setAttendanceData] = useState([]);

  const [rawAttendanceData, setRawAttendanceData] = useState([]);
  console.log('rawAttendanceData', rawAttendanceData);

  console.log('ADDD->', attendanceData);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 5,
  });

  const handlePaginationChange = (newModel) => {
    setPaginationModel(newModel);
  };
  useEffect(() => {
    setAttendanceData([]); // 👈 DataGrid clear
    setSearchText('');
  }, [
    formData?.monthYear,
    formData?.department,
    formData?.employeeName,
    attendanceMode,
  ]);
  const ATTENDANCE_CLASS_MAP = {
    PP: 'present-cell',
    OD: 'od-cell',
    CTO: 'cto-cell',

    PA: 'halfday-cell',
    RR: 'restday-cell',

    CL: 'leave-cell',
    EL: 'leave-cell',
    SL: 'leave-cell',
    ML: 'leave-cell',
    PL: 'leave-cell',

    LWP: 'lwp-cell',
    HH: 'holiday-cell',
  };

  const filteredattendanceData = attendanceData.filter((item) => {
    if (!searchText) return true;

    const search = searchText.toLowerCase();

    return (
      String(item.employeeName || '')
        .toLowerCase()
        .includes(search) ||
      String(item.employeeCode || '')
        .toLowerCase()
        .includes(search)
    );
  });
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };
  const [actionType, setActionType] = useState(null);
  const [enviroData, setEnviroData] = useState({});
  console.log('MED', enviroData);
  const isMonthlyEditAllowed = enviroData?.isMonthlyattendenceedit === true;

  const validateForm = (data) => {
    const errors = {};
    if (!data.department) errors.department = 'Department  is required.';
    if (!data.monthYear) errors.monthYear = 'Month/Year is required.';

    return errors;
  };
  const handleSelectedOrders = (selectedRows) => {
    if (!selectedRows?.monthdate) return;

    const month = dayjs(selectedRows.monthdate, 'MMM-YYYY');
    const lastDate = month.endOf('month');

    setFormData((prev) => ({
      ...prev,
      monthYear: month,
      attendanceDate: lastDate.format('DD-MMM-YYYY'),
      department: {
        departmentcode: selectedRows?.departmentcode || '',
        departmentname: selectedRows?.departmentname || '',
      },
    }));

    setSelectedRow(selectedRows?.searchkey);
    setOpenLockPopup(false);
    setAttendanceStatus(0);
  };

  const getdata = async (selectedRow) => {
    try {
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const fromDate = dayjs(formData.monthYear)
        .startOf('month')
        .format('YYYY-MM-DD');

      const toDate = dayjs(formData.monthYear)
        .endOf('month')
        .format('YYYY-MM-DD');
      const params = {
        fromDate: convertDateToUnixTimestamp(fromDate),
        toDate: convertDateToUnixTimestamp(toDate),
        departmentCode: formData.department?.departmentcode,
      };
      const response = await getSingleDetail(params, config);
      console.log('RD', response?.data?.data);
      const res = response?.data?.data || [];
      console.log('Res->', res);
      // 🔒 lock rule
      const isLocked = res?.dtoList?.some(
        (row) => !!row.salaryDocId?.toString().trim()
      );
      // global status set
      setAttendanceStatus(isLocked ? 1 : 0);

      // popup open
      if (isLocked) {
        setOpenLockPopup(true);
      }
      setRawAttendanceData(res?.dtoList || []);
      const list = buildGridRows(res?.dtoList || [], formData.monthYear);
      setAttendanceData(list);
    } catch (error) {
      console.log(error);
      showToast('error', 'Failed to fetch data');
    }
  };
  useEffect(() => {
    if (selectedRow) {
      getdata(selectedRow);
    }
  }, [selectedRow]);
  const fetchRows = async (payload) => {
    try {
      // const encryptedData = encryptData(payload, secretKey);
      // const sendData = { data: encryptedData };
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getAllAttendanceEntryMaster(payload, config);

      // const newKey = response?.headers['authkey']?.toString();
      // console.log('New--Ke323222y', newKey);

      // if (newKey && authData?.loginResponse?.authKey !== newKey) {
      //   setAuthData((prev) => ({
      //     ...prev,
      //     loginResponse: {
      //       ...(prev?.loginResponse || {}),
      //       authKey: newKey,
      //     },
      //   }));
      // }
      // const decryptedData = decryptData(response?.data?.data, secretKey);
      // console.log('DDTGM', decryptedData);
      // return decryptedData;

      return response?.data;
      // return response?.data;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };
  const searchColumns = [
    { field: 'monthdate', headerName: 'Month/Year', flex: 1 },
    { field: 'departmentname', headerName: 'Department', flex: 2 },
  ];
  const attendanceOptions = ['PP', 'LWP', 'HH'];
  const handleRowUpdate = (newRow, oldRow) => {
    // 1️⃣ Update Grid UI
    setAttendanceData((prev) =>
      prev.map((row) => (row.id === newRow.id ? newRow : row))
    );

    // 2️⃣ Update Raw API Data (ONLY OT Approved)
    setRawAttendanceData((prev) =>
      prev.map((emp) =>
        emp.empCode === newRow.empCode
          ? { ...emp, otHoursApproved: newRow.otHoursApproved }
          : emp
      )
    );

    return newRow;
  };

  // const handleRowUpdate = (newRow, oldRow) => {
  //   // 1️⃣ Update Grid
  //   setAttendanceData((prev) =>
  //     prev.map((row) => (row.id === newRow.id ? newRow : row))
  //   );

  //   // 2️⃣ Update Raw API Data (ONLY ONE EMPLOYEE)
  //   setRawAttendanceData((prev) =>
  //     prev.map((emp) => {
  //       if (emp.empCode !== newRow.empCode) return emp;

  //       const updatedAttendance = emp.attendance.map((att) => {
  //         const day = dayjs(att.a_Date, 'DD-MMM-YYYY').date();
  //         return {
  //           ...att,
  //           manualCode: newRow[day] ?? att.manualCode,
  //         };
  //       });

  //       return {
  //         ...emp,
  //         attendance: updatedAttendance,
  //         otHoursApproved: newRow.otHoursApproved, // ✅ ONLY THIS EMP
  //       };
  //     })
  //   );

  //   return newRow;
  // };

  const getDaysInMonth = (monthYear) => {
    if (!monthYear) return 31; // default
    return dayjs(monthYear).daysInMonth();
  };

  const daysInMonth = getDaysInMonth(formData.monthYear);
  const isSunday = (day) => {
    if (!formData.monthYear) return false;
    const date = dayjs(formData.monthYear).date(Number(day));
    return date.day() === 0; // 0 = Sunday
  };
  // const columns = [
  //   { field: 'a_date', headerName: 'Employee Name', width: 160 },
  //   { field: 'departmentname', headerName: 'Employee Code', width: 120 },

  //   ...Array.from({ length: daysInMonth }, (_, i) => ({
  //     field: String(i + 1),
  //     headerName: String(i + 1),
  //     width: 60,
  //     editable: true,
  //     type: 'singleSelect',
  //     valueOptions: attendanceOptions,
  //     align: 'center',
  //     headerAlign: 'center',
  //     cellClassName: (params) => {
  //       if (params.value === 'A') return 'absent-cell';
  //       if (params.value === 'P') return 'present-cell';
  //       if (params.value === 'WO') return 'wo-cell';
  //       return '';
  //     },
  //   })),
  // ];
  console.log('MoT', enviroData?.ismannualot);
  const columns = React.useMemo(
    () => [
      {
        field: 'employeeName',
        headerName: 'Employee Name',
        width: 160,
        renderCell: (params) => (
          <Box
            sx={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              width: '100%',
            }}
          >
            <Typography sx={{ fontSize: 13 }}>
              {params.row.employeeName}
            </Typography>

            <Tooltip
              arrow
              title={
                <Box>
                  <Typography fontSize={12}>
                    <b>Name:</b> {params.row.employeeName || '-'}
                  </Typography>
                  <Typography fontSize={12}>
                    <b>Joining Date:</b> {params.row.doj || '-'}
                  </Typography>
                  <Typography fontSize={12}>
                    <b>Leaving Date:</b> {params.row.dol || '-'}
                  </Typography>
                </Box>
              }
            >
              <IconButton size="small">
                <InfoOutlined fontSize="small" />
              </IconButton>
            </Tooltip>
          </Box>
        ),
      },
      { field: 'employeeCode', headerName: 'Employee Code', width: 120 },
      // { field: 'doj', headerName: 'Joining Dt.', width: 95 },
      // { field: 'dol', headerName: 'Leaving Dt.', width: 95 },

      ...Array.from({ length: daysInMonth }, (_, i) => {
        const day = String(i + 1);
        return {
          field: day,
          headerName: day,
          width: 60,
          editable: isMonthlyEditAllowed,
          type: 'singleSelect',
          valueOptions: attendanceOptions,
          align: 'center',
          headerAlign: 'center',
          cellClassName: (params) => {
            if (isSunday(day)) return 'sunday-cell';
            return ATTENDANCE_CLASS_MAP[params.value] || '';
          },
        };
      }),

      {
        field: 'otHoursActual',
        headerName: 'OT Actual',
        width: 80,
        align: 'center',
        headerAlign: 'center',
      },
      {
        field: 'otHoursApproved',
        headerName: 'OT Approved',
        width: 100,
        align: 'center',
        headerAlign: 'center',
        editable: enviroData?.ismannualot === true,
      },
    ],
    [
      daysInMonth,
      isMonthlyEditAllowed,
      attendanceOptions,
      enviroData?.ismannualot, // 🔥 MOST IMPORTANT
    ]
  );

  const handleConfirmationModal = async (state) => {
    if (state === false) {
      setOpenConfirmationModal(false);
    } else {
      if (content === 'Delete the record.') {
        setOpenConfirmationModal(false);
        setOpenCancelModal(true);
        return;
      }
      if (content === 'Save the record.') {
        const fromDate = dayjs(formData.monthYear)
          .startOf('month')
          .format('YYYY-MM-DD');

        const toDate = dayjs(formData.monthYear)
          .endOf('month')
          .format('YYYY-MM-DD');
        const params = {
          fromDate: convertDateToUnixTimestamp(fromDate),
          toDate: convertDateToUnixTimestamp(toDate),
          departmentCode: formData.department?.departmentcode,
        };
        const payload = {
          dtoList: rawAttendanceData,
          modifyReasonMdlDTO: {
            keyCode: null,
            keyValue: null,
            mode: 'Save',
            remark: null,
            lstCancelReason: null,
          },
        };
        console.log('Payload->Save', payload);
        const config = {
          headers: {
            // authKey: authData?.loginResponse?.authKey,
            Authorization: token,
          },
        };
        console.log('saveParams', params);
        const res = await saveAttendanceEntryMaster(params, payload, config);
        if (res?.data?.status === 'success') {
          const firstSuccess = res?.data?.info?.[0];

          const message = firstSuccess
            ? `${firstSuccess.description}`
            : 'Something went wrong';
          showToast('success', message);
          handleReset();
          setMode(MODES.BROWSE);
        }
        if (res?.data?.status === 'fail') {
          const firstError = res?.data?.error?.[0];

          const message = firstError
            ? `${firstError.code} - ${firstError.description}`
            : 'Something went wrong';

          showToast('error', message);
        }
      }
      if (content === 'Cancel the changes.') {
        handleReset();
      }
      setOpenConfirmationModal(false);
    }
  };
  const handleModifySubmit = async ({ data }) => {
    const config = { headers: { Authorization: token } };

    if (actionType === 'DELETE') {
      const fromDate = dayjs(formData.monthYear)
        .startOf('month')
        .format('YYYY-MM-DD');

      const toDate = dayjs(formData.monthYear)
        .endOf('month')
        .format('YYYY-MM-DD');
      const params = {
        fromDate: convertDateToUnixTimestamp(fromDate),
        toDate: convertDateToUnixTimestamp(toDate),
        departmentCode: formData.department?.departmentcode,
      };
      const res = await deleteAttendanceEntryMaster(
        params,
        {
          keyCode: data?.reason?.code,
          keyValue: data?.reason?.name,
          mode: 'DELETE',
          remark: data?.remark || '',
          lstCancelReason: null,
        },
        config
      );
      if (res?.data?.status === 'success') {
        const firstSuccess = res?.data?.info?.[0];

        const message = firstSuccess
          ? `${firstSuccess.description}`
          : 'Something went wrong';
        showToast('success', message);
        handleReset();
        handleCancelClose();
        setActionType(null);
        setMode(MODES.BROWSE);
      }
      if (res?.data?.status === 'fail') {
        const firstError = res?.data?.error?.[0];

        const message = firstError
          ? `${firstError.code} - ${firstError.description}`
          : 'Something went wrong';

        showToast('error', message);
        handleCancelClose();
      }
    }
    if (actionType === 'UPDATE') {
      const fromDate = dayjs(formData.monthYear)
        .startOf('month')
        .format('YYYY-MM-DD');

      const toDate = dayjs(formData.monthYear)
        .endOf('month')
        .format('YYYY-MM-DD');
      const params = {
        fromDate: convertDateToUnixTimestamp(fromDate),
        toDate: convertDateToUnixTimestamp(toDate),
        departmentCode: formData.department?.departmentcode,
      };
      const res = await saveAttendanceEntryMaster(
        params,
        {
          dtoList: rawAttendanceData,
          modifyReasonMdlDTO: {
            keyCode: data?.reason?.code,
            keyValue: data?.reason?.name,
            mode: 'Edit',
            remark: data?.remark || '',
            lstCancelReason: null,
          },
        },
        config
      );
      if (res?.data?.status === 'success') {
        const firstSuccess = res?.data?.info?.[0];

        const message = firstSuccess
          ? `${firstSuccess.description}`
          : 'Something went wrong';
        showToast('success', message);
        handleReset();
        handleCancelClose();
        setActionType(null);
        setMode(MODES.BROWSE);
      }
      if (res?.data?.status === 'fail') {
        const firstError = res?.data?.error?.[0];

        const message = firstError
          ? `${firstError.code} - ${firstError.description}`
          : 'Something went wrong';

        showToast('error', message);
        handleCancelClose();
      }
    }
  };
  const handleReset = () => {
    setFormData({
      department: null,
      monthYear: null,
      attendanceDate: '',

      preparedInfo: null,
      modifiedInfo: null,
    });
    setOpenLockPopup(false);
    setAttendanceStatus(0);

    setAttendanceMode('ALL');
    setAttendanceData([]);
    setSelectedRow('');
    setFormErrors({});
  };
  const handleSearchClick = () => {
    setIsSearchModalOpen(true);
  };
  const getDepartmentData = async (payload) => {
    try {
      // const encryptedPayload = { data: encryptData(payload, secretKey) };
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };

      const response = await getDepartmentApi(payload, config);

      // const newKey = response.headers['authkey']?.toString();
      // if (newKey && authData?.loginResponse?.authKey !== newKey) {
      //   setAuthData((prev) => ({
      //     ...prev,
      //     loginResponse: {
      //       ...(prev?.loginResponse || {}),
      //       authKey: newKey,
      //     },
      //   }));
      // }
      // const decryptedData = decryptData(response.data.data, secretKey);
      // console.log('skkDD', decryptedData);
      // return decryptedData;
      return response?.data;
    } catch (error) {
      console.error('Error fetching Employees:', error);
    }
  };
  const getEmployee = async (payload) => {
    try {
      // const encryptedPayload = { data: encryptData(payload, secretKey) };
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };

      const response = await getEmployeesApi(payload, config);

      // const newKey = response.headers['authkey']?.toString();
      // if (newKey && authData?.loginResponse?.authKey !== newKey) {
      //   setAuthData((prev) => ({
      //     ...prev,
      //     loginResponse: {
      //       ...(prev?.loginResponse || {}),
      //       authKey: newKey,
      //     },
      //   }));
      // }
      // const decryptedData = decryptData(response.data.data, secretKey);
      // console.log('skkDD', decryptedData);
      // return decryptedData;
      return response?.data;
    } catch (error) {
      console.error('Error fetching Employees:', error);
    }
  };

  const config = {
    headers: {
      Authorization: token,
    },
  };
  const employeeHook = useMasterAutocomplete(
    getEmployee,
    'employeeName',
    config,
    isDisabled
  );
  const departmentHook = useMasterAutocomplete(
    getDepartmentData,
    'departmentname',
    config,
    isDisabled
  );
  const getEnviro = async () => {
    const config = {
      headers: {
        Authorization: token,
      },
    };

    try {
      const res = await getEnviroApi(config);

      setEnviroData(res?.data?.data);
    } catch (error) {
      console.log('error', error);
      showToast('error', 'Failed to fetch enviro');
    }
  };
  useEffect(() => {
    getEnviro();
  }, []);
  const isMonthCompleted = (monthYear) => {
    if (!monthYear) return false;

    const today = dayjs().endOf('day');
    const monthEnd = dayjs(monthYear).endOf('month');

    return today.isAfter(monthEnd);
  };

  const handleAction = useCallback(
    async (action) => {
      switch (action) {
        case 'Add':
          setMode(MODES.ADD);
          handleReset();

          break;
        case 'Edit':
          if (isAttendanceLocked) {
            // showToast('info', 'Salary Created,record cannot be edited');
            showStatusModal(
              'Salary already generated. Record cannot be edited.'
            );
            return;
          }
          setMode(MODES.EDIT);
          break;

        case 'Delete':
          if (isAttendanceLocked) {
            // showToast('info', 'Salary Created,record cannot be deleted');
            showStatusModal(
              'Salary already generated. Record cannot be deleted.'
            );
            return;
          }
          setActionType('DELETE');
          // setOpenCancelModal(true);

          setContent('Delete the record.');
          setOpenConfirmationModal(true);
          break;

        case 'Save': {
          const errors = validateForm(formData);
          setFormErrors(errors);

          if (Object.keys(errors).length > 0) {
            const firstErrorMessage = Object.values(errors)[0];
            toast.error(firstErrorMessage);
            return;
          }
          if (!isMonthCompleted(formData.monthYear)) {
            showStatusModal(
              'Selected month is not completed yet. You can save attendance only after month end.'
            );
            return;
          }

          if (selectedRow) {
            setActionType('UPDATE');
            setOpenCancelModal(true);
          } else {
            setContent('Save the record.');
            setOpenConfirmationModal(true);
          }
          break;
        }
        case 'Cancel':
          setContent('Cancel the changes.');
          setMode(MODES.BROWSE);
          setOpenConfirmationModal(true);
          break;
        case 'ManageSite':
          setManageSiteModalOpen(true);

          break;
        default:
          break;
      }
    },
    [formData, selectedRow, isAttendanceLocked]
  );
  const fetchDepartmentModifyHistory = async (departmentCode) => {
    try {
      setHistoryLoading(true);

      const config = {
        headers: {
          Authorization: token,
        },
      };

      const res = await getModifyHistoryApi(departmentCode, config);

      const mappedData =
        res?.data?.data?.map((item, index) => ({
          id: index + 1,
          reason: item?.modifyReason || '-',
          remark: item?.remark || '-',
          mode: item?.mode || '-',
          dateTime: item?.dateTime || '-',
          userName: item?.userName || '-',
          accountUnit: item?.siteSName || '-',
        })) || [];

      setHistoryRows(mappedData);
    } catch (error) {
      showToast('error', 'Failed to load modify history');
      setHistoryRows([]);
    } finally {
      setHistoryLoading(false);
    }
  };
  const fetchModifyReasons = async () => {
    try {
      const res = await getModifyReasonsApi({
        headers: { Authorization: token },
      });
      setModifyOptions(res?.data?.data || []);
    } catch {
      setModifyOptions([]);
    }
  };

  const handleMonthYearChange = (value) => {
    if (!value) {
      setFormData((prev) => ({
        ...prev,
        monthYear: null,
        attendanceDate: '',
      }));
      setFormErrors((prev) => ({
        ...prev,
        monthYear: 'Month/Year is required.',
      }));

      return;
    }

    const lastDate = dayjs(value).endOf('month');

    setFormData((prev) => ({
      ...prev,
      monthYear: value,
      attendanceDate: lastDate.format('DD-MMM-YYYY'),
    }));
    setFormErrors((prev) => {
      const { monthYear, ...rest } = prev;
      return rest;
    });
  };

  const buildGridRows = (apiData, monthYear) => {
    const daysInMonth = dayjs(monthYear).daysInMonth();

    return apiData.map((emp, index) => {
      const attendanceMap = buildAttendanceMap(emp.attendance);

      const row = {
        id: index + 1,
        empCode: emp.empCode,
        employeeName: emp.empName,
        employeeCode: emp.empManualCode,
        otHoursActual: emp.otHoursActual || 0,
        otHoursApproved: emp.otHoursApproved || 0,
        doj: emp?.doj || '-',
        dol: emp?.dol || '-',
      };

      for (let day = 1; day <= daysInMonth; day++) {
        row[day] = attendanceMap[day] || 'X';
      }

      return row;
    });
  };

  const buildAttendanceMap = (attendance) => {
    const map = {};
    attendance.forEach((item) => {
      const day = dayjs(item.a_Date, 'DD-MMM-YYYY').date();
      map[day] = item.manualCode; // 👈 SAME AS API
    });
    return map;
  };
  const [loading, setLoading] = useState(false);

  const checkAnyAttendanceMissing = async (params) => {
    const config = {
      headers: {
        Authorization: token,
      },
    };
    try {
      const response = await checkMissingAttendance(config, params);
      console.log('checkMissingAttendance', response);
      if (response?.status === 'success') {
        if (response?.data !== null) {
          setMissingData(response?.data);
          return true;
        } else {
          return false;
        }
      }
    } catch (error) {
      console.error('Error in checkMissingAttendance Api..!');
      return true;
    }
  };
  const handleFillAttendance = async () => {
    if (!formData.monthYear) {
      showToast('error', 'Please select Month & Year');
      return;
    }
    if (attendanceMode === 'SINGLE' && !formData.employeeName) {
      showToast('error', 'Please select Employee');
      return;
    }
    const config = {
      headers: {
        Authorization: token,
      },
    };

    const fromDate = dayjs(formData.monthYear)
      .startOf('month')
      .format('YYYY-MM-DD');

    const toDate = dayjs(formData.monthYear)
      .endOf('month')
      .format('YYYY-MM-DD');

    const params = {
      fromDate: convertDateToUnixTimestamp(fromDate),
      toDate: convertDateToUnixTimestamp(toDate),
      departmentCode: formData.department?.departmentcode,
    };
    const isAttendanceMissing = await checkAnyAttendanceMissing(params);
    if (isAttendanceMissing) return;
    const multiparams = {
      fromDate: convertDateToUnixTimestamp(fromDate),
      toDate: convertDateToUnixTimestamp(toDate),
      departmentCode: formData.department?.departmentcode,
      employeeCode: formData?.employeeName?.employeecode,
    };

    const toastId = toast.loading('Processing Attendance...', {
      style: {
        borderRadius: '10px',
        background: '#0B3C5D',
        color: '#fff',
        fontSize: '14px',
        fontWeight: 500,
      },
    });
    try {
      setLoading(true);

      const res =
        attendanceMode === 'SINGLE'
          ? await fillAttendanceSingleAPI(multiparams, config)
          : await fillAttendanceAPI(params, config);
      console.log('res', res);
      if (res?.data?.status === 'success') {
        setRawAttendanceData(res?.data?.data || []);
        const list = buildGridRows(res?.data?.data || [], formData.monthYear);
        setAttendanceData(list);
        if (list.length === 0) {
          // toast.success('No Record Found');
          showToast('success', 'No Record Found');
        } else {
          showToast('success', 'Attendance Filled Successfully');
          // toast.success('Attendance Filled Successfully');
        }
      } else {
        showToast('error', 'Something went wrong');
      }
    } catch (error) {
      console.error(error);
      // toast.error('Failed to fill attendance');
      showToast('error', 'Failed to Fill attendance');
    } finally {
      setLoading(false);
      toast.dismiss(toastId);
    }

    // setAttendanceData(dummyAttendanceData);
    // showToast('success', 'Attendance Fill Successfully');
  };
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box sx={{ flexGrow: 1, backgroundColor: '#ECF0F1', minHeight: '100vh' }}>
        <DmTopBar
          title="Monthly Attendance Entry"
          mode={mode}
          onAction={handleAction}
          onSearchClick={handleSearchClick}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={topBarPermission}
        />

        <Container maxWidth={false} sx={{ mt: 2, pb: 2 }}>
          <Paper elevation={4} sx={{ borderRadius: 2 }}>
            <Box
              sx={{
                p: { xs: 1.5, sm: 2 },
                bgcolor: 'white',
                borderRadius: '50%',
              }}
            >
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 2,
                    mb: 3,
                    borderRadius: 2,
                    // border: '1px solid #d0d7de',
                    backgroundColor: '#f9fbfc',
                    border: '1px solid #b0bec5',
                    elevation: 3,
                  }}
                >
                  <Typography
                    variant="subtitle1"
                    sx={{
                      fontWeight: 600,
                      mb: 2,
                      color: '#0B3C5D',
                    }}
                  >
                    Attendance Details
                  </Typography>
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6} md={2.5}>
                      <DmPagingHelp
                        hook={departmentHook}
                        value={formData.department}
                        onChange={(e, v) => {
                          setFormData((prev) => ({ ...prev, department: v }));
                          setFormErrors((prev) => ({
                            ...prev,
                            department: '',
                          }));
                        }}
                        labelField="departmentname"
                        label="Department"
                        placeholder="Search Department"
                        // disabled={isDisabled}
                        disabled={isDisabled || !!selectedRow}
                        error={!!formErrors.department}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                      <DatePicker
                        views={['year', 'month']}
                        label="Month / Year"
                        value={formData.monthYear}
                        onChange={handleMonthYearChange}
                        disabled={isDisabled || !!selectedRow}
                        slotProps={{
                          textField: {
                            // ...registerTextField(26),
                            size: 'small',
                            fullWidth: true,
                            required: true,
                            variant: 'outlined',
                            error: !!formErrors.monthYear,
                          },
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                      <DmTextfield
                        value={formData.attendanceDate}
                        disabled
                        fullWidth
                        size="small"
                        label="Attendance Date"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={2}>
                      <TextField
                        select
                        fullWidth
                        size="small"
                        label="Attendance Mode"
                        value={attendanceMode}
                        disabled={isDisabled}
                        onChange={(e) => {
                          const value = e.target.value;
                          setAttendanceMode(value);

                          if (value === 'ALL') {
                            setFormData((prev) => ({
                              ...prev,
                              employeeName: null,
                            }));
                          }
                        }}
                      >
                        <MenuItem value="ALL">All Employees</MenuItem>
                        <MenuItem value="SINGLE">Single Employee</MenuItem>
                      </TextField>
                    </Grid>
                    <Grid item xs={12} sm={6} md={2.5}>
                      <DmPagingHelp
                        hook={employeeHook}
                        value={formData.employeeName}
                        onChange={(e, v) => {
                          setFormData((prev) => ({
                            ...prev,
                            employeeName: v,
                          }));
                        }}
                        labelField="employeename"
                        placeholder="Search Employee"
                        label="Employee Name"
                        disabled={attendanceMode !== 'SINGLE' || isDisabled}
                        required={attendanceMode === 'SINGLE'}
                        // error={!!formErrors.employeeName}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={1}>
                      <Tooltip
                        title={
                          isFillAttendanceDisabled
                            ? 'Please select Department & Month/Year'
                            : ''
                        }
                        arrow
                      >
                        <span>
                          <Button
                            fullWidth
                            variant="contained"
                            startIcon={<HowToReg />}
                            disabled={isFillAttendanceDisabled}
                            onClick={handleFillAttendance}
                            sx={{
                              height: 40,
                              borderRadius: 2,

                              bgcolor: isFillAttendanceDisabled
                                ? '#a6becaff'
                                : '#0B3C5D',
                              color: isFillAttendanceDisabled
                                ? '#fff'
                                : '#ffffff',

                              '&:hover': {
                                bgcolor: isFillAttendanceDisabled
                                  ? '#d6e0e7'
                                  : '#092f48',
                              },

                              '&.Mui-disabled': {
                                bgcolor: '#a6becaff',
                                color: '#000',
                              },
                            }}
                          >
                            Fill
                          </Button>
                        </span>
                      </Tooltip>
                    </Grid>
                  </Grid>
                </Paper>
                <Paper
                  elevation={1}
                  sx={{
                    mt: 2,
                    p: 2,
                    borderRadius: 2,
                    border: '1px solid #d0d7de',
                    backgroundColor: '#f9fbfc',
                  }}
                >
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} md={4}>
                      <DmTextfield
                        fullWidth
                        size="small"
                        label="Search Employee"
                        placeholder="Search by employee name & code..."
                        value={searchText}
                        onChange={(e) => setSearchText(e.target.value)}
                        inputProps={{ maxLength: 32 }}
                        InputProps={{
                          startAdornment: (
                            <InputAdornment position="start">
                              <Search fontSize="small" />
                            </InputAdornment>
                          ),
                        }}
                        sx={{
                          '& input::placeholder': {
                            fontSize: {
                              xs: '10px', // mobile
                              sm: '16px', // tablet+
                            },
                          },
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} md={8} textAlign="right">
                      {isAttendanceLocked && (
                        <Alert
                          severity="warning"
                          sx={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            py: 0.5,
                            px: 2,
                            fontSize: '12.5px',
                            borderRadius: 1,
                          }}
                        >
                          Attendance locked.
                        </Alert>
                      )}
                    </Grid>
                  </Grid>
                  <Box
                    sx={{
                      width: '100%',
                      minHeight: 225,
                      mt: 2,
                      position: 'relative',
                    }}
                  >
                    <DataGrid
                      rows={filteredattendanceData}
                      columns={columns}
                      processRowUpdate={handleRowUpdate}
                      experimentalFeatures={{ newEditingApi: true }}
                      getRowId={(row) => row.id}
                      rowHeight={32}
                      pageSizeOptions={[5, 10]}
                      paginationModel={paginationModel}
                      onPaginationModelChange={handlePaginationChange}
                      pagination
                      slots={{
                        noRowsOverlay: NoRecordsOverlay,
                      }}
                      sx={{
                        minHeight: 225,
                        // pointerEvents: isAttendanceLocked ? 'none' : 'auto',
                        // opacity: isAttendanceLocked ? 0.6 : 1,
                        /* ===== HEADER ===== */
                        '& .present-cell': {
                          background: '#E8F5E9',
                          fontWeight: 600,
                        },
                        '& .od-cell': {
                          background: '#E3F2FD',
                          fontWeight: 600,
                        },
                        '& .cto-cell': {
                          background: '#E0F2F1',
                          fontWeight: 600,
                        },

                        '& .halfday-cell': {
                          background: '#FFF8E1',
                          fontWeight: 600,
                        },
                        '& .restday-cell': {
                          background: '#F3E5F5',
                          fontWeight: 600,
                        },

                        '& .leave-cell': {
                          background: '#E1F5FE',
                          fontWeight: 600,
                        },

                        '& .lwp-cell': {
                          background: '#FFEBEE',
                          color: '#C62828',
                          fontWeight: 700,
                        },

                        '& .holiday-cell': {
                          background: '#FFF3E0',
                          fontWeight: 600,
                        },

                        '& .sunday-cell': {
                          background: '#F8CE8F',
                          fontWeight: 700,
                        },

                        '& .MuiDataGrid-columnHeaders': {
                          backgroundColor: '#a6becaff',
                          color: '#000',
                          minHeight: 36,
                          maxHeight: 36,
                        },
                        '& .MuiDataGrid-columnHeader': {
                          backgroundColor: '#a6becaff',
                          minHeight: 36,
                          maxHeight: 36,
                          paddingY: 0.5,
                        },
                        '& .MuiDataGrid-columnHeaderTitle': {
                          color: '#000',
                          fontWeight: 600,
                          fontSize: '12px',
                        },

                        /* ===== ROW DATA ===== */
                        '& .MuiDataGrid-row': {
                          maxHeight: 32,
                          minHeight: 32,
                        },
                        '& .MuiDataGrid-cell': {
                          fontSize: '11.5px',
                          paddingY: '2px',
                        },

                        /* ===== FOOTER ===== */
                        '& .MuiDataGrid-footerContainer': {
                          backgroundColor: '#a6becaff',
                          color: '#000',
                          minHeight: 36,
                          maxHeight: 36,
                        },
                        '& .MuiTablePagination-root': {
                          color: '#000',
                          fontSize: '11.5px',
                        },

                        /* ===== STRIPES ===== */
                        '& .even-row': { backgroundColor: '#f5f5f5' },
                        '& .odd-row': { backgroundColor: '#eaeaea' },

                        '& .MuiDataGrid-root': { border: 'none' },
                      }}
                      hideFooterSelectedRowCount
                      disableColumnFilter
                      disableColumnMenu
                      disableColumnSelector
                      disableColumnResize
                      disableColumnSorting
                    />
                  </Box>
                </Paper>
              </LocalizationProvider>
            </Box>
          </Paper>
        </Container>
      </Box>

      <DmConfirmationModal
        state={content}
        openCloseModal={openConfirmationModal}
        handleCloseModal={handleConfirmationModal}
      />
      <StatusModal
        formdata={formData}
        open={statusModalOpen}
        message={statusMessage}
        onClose={handleModalClose}
      />
      <DmSearchModal
        modalTitle="Monthly Attendance Entry"
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn="monthdate"
        sortfield="monthdate"
        headerName={'Month/Year'}
        selectLinkedUserClick={handleSelectedOrders}
        isMobile={isMobile}
        isSelect={false}
        fetchRows={fetchRows}
        getRowId={(row) => row.searchkey}
      />
      <ModifyReason
        openCancelModel={openCancelModel}
        handleCancelClose={handleCancelClose}
        selectedRow={selectedRow}
        onSubmit={handleModifySubmit}
        fetchHistory={fetchDepartmentModifyHistory}
        historyRows={historyRows}
        historyLoading={historyLoading}
        fetchReason={fetchModifyReasons}
        modifyOptions={modifyOptions}
      />

      <AttendanceMissingPopup
        open={!!missingData}
        onClose={() => setMissingData(null)}
        data={missingData}
      />
    </ThemeProvider>
  );
};

export default MonthlyAttendanceEntry;
