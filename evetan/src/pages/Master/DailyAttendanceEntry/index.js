import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  Alert,
  Box,
  Button,
  Container,
  CssBaseline,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Divider,
  Grid,
  IconButton,
  InputAdornment,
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
  useUtilityContext,
  getUnixTimestamp,
  DmPagingHelp,
  useMasterAutocomplete,
  DmAutocomplete,
  DmTopBar,
  ModifyReason,
  convertDateToUnixTimestamp,
} from '@dataman-erp/shared';
import { useAuthContext } from '@dataman-erp/shared-ts';
import { MODES } from '../../../components/ENUMS/index';
import MobileCard from './MobileCard';

import CryptoJS from 'crypto-js';
import { theme } from '../EmployeeMaster/utils';

import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

import { DataGrid } from '@mui/x-data-grid';
import { Edit, HowToReg, Inbox, Search } from '@mui/icons-material';
import {
  deleteAttendanceEntryMaster,
  fillAttendanceAPI,
  getAllAttendanceEntryMaster,
  getAttendanceStatusHelp,
  getDepartmentApi,
  getEnviroApi,
  getModifyHistoryApi,
  getModifyReasonsApi,
  getShifthelp,
  getSingleDetail,
  saveAttendanceEntryMaster,
} from '../../../services/DailyAttendanceEntryApis';
import toast from 'react-hot-toast';
import { encodeQueryParamsToBase64 } from '../../../components/utils/base64Query';
import { useDailyAttendanceContext } from '@dataman-erp/contexts';
import StatusModal from './StatusModal';

const DailyAttendanceEntry = () => {
  const { token, authData, setAuthData } = useAuthContext();
  // const userName = authData?.pcsData?.userName;
  // console.log('un', userName);

  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;
  const isMobile = useMediaQuery('(max-width:600px)');

  const { formData, setFormData } = useDailyAttendanceContext();
  console.log('FD', formData);
  const [modalData, setModalData] = useState({
    employeeName: '',
    manualCode: '',
    shift: '',
    attendanceStatus: '',
    inTime: '',
    outTime: '',
    outDate: '',
    lateTime: '',
    lateTimeHour: '',
    lateType: '',
    ot: '',
    otHours: '',
    otMinutesApproved: '',
    otHoursApproved: '',
  });
  console.log('Modal Data', modalData);
  console.log('FD', formData);
  const [content, setContent] = useState('');
  const [searchText, setSearchText] = useState('');
  const [open, setOpen] = useState(false);
  const [mode, setMode] = useState(MODES.BROWSE);
  const isDisabled = mode === MODES.BROWSE;
  const [selectedRow, setSelectedRow] = useState('');
  const hasData = !!selectedRow;
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 5,
  });
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [errors, setErrors] = useState({});
  const [historyRows, setHistoryRows] = useState([]);
  const [modifyOptions, setModifyOptions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [openCancelModel, setOpenCancelModal] = useState(false);
  const [shiftData, setShiftData] = useState([]);
  const [attendanchelpData, setAttendanceHelpData] = useState([]);
  console.log('AttendanceHep', attendanchelpData);

  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const showStatusModal = (message) => {
    setStatusMessage(message);
    setStatusModalOpen(true);
  };
  const handleModalClose = () => {
    setStatusModalOpen(false);
  };
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };
  const [actionType, setActionType] = useState(null);
  const [enviroData, setEnviroData] = useState({});
  const [editRow, setEditRow] = useState(null);
  console.log('Edit', editRow);
  const inTimeRef = useRef(null);

  useEffect(() => {
    if (open) {
      const timer = setTimeout(() => {
        inTimeRef.current?.focus();
      }, 200);

      return () => clearTimeout(timer);
    }
  }, [open]);
  // useEffect(() => {
  //   setAttendanceData([]); // 👈 DataGrid clear
  //   setSearchText('');
  // }, [formData?.department, formData?.date]);
  const validateForm = (data) => {
    const errors = {};

    if (!data.date) errors.date = 'Date is required.';
    if (!data.department) errors.department = 'Department  is required.';

    return errors;
  };
  const handleDateChange = (newValue) => {
    setFormData((prev) => ({
      ...prev,
      date: newValue ? newValue.format('YYYY-MM-DD') : null,
    }));
    setFormErrors((prev) => ({
      ...prev,
      date: '',
    }));
  };

  const isFillAttendanceDisabled =
    !!selectedRow || !formData.date || !formData.department;
  console.log('selectedRRRRR', selectedRow);
  const handlePaginationChange = (newModel) => {
    setPaginationModel(newModel);
  };
  const [attendanceData, setAttendanceData] = useState([]);

  console.log('attendanceData', attendanceData);
  const handleClose = () => {
    setModalData({});
    setOpen(false);
    setErrors({});
  };
  const filteredattendanceData = attendanceData.filter((item) => {
    const search = searchText.toLowerCase();

    return (
      item.empName?.toLowerCase().includes(search) ||
      item.empManualCode?.toLowerCase().includes(search)
    );
  });
  const [attendanceStatus, setAttendanceStatus] = useState(0);
  const handleSelectedOrders = (selectedRows) => {
    console.log('Selected Data Received:', selectedRows);
    setSelectedRow(selectedRows.searchkey);

    setOpenLockPopup(false);
    setAttendanceStatus(0);
  };
  const [openLockPopup, setOpenLockPopup] = useState(false);
  console.log('ans', attendanceStatus, openLockPopup);
  const isAttendanceLocked = attendanceStatus === 2;

  const getdata = async (selectedRow) => {
    try {
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const encodedSelectedRow = encodeQueryParamsToBase64(selectedRow);
      const queryParams = {
        searchKey: encodedSelectedRow,
      };
      const response = await getSingleDetail(queryParams, config);
      console.log('RD', response?.data?.data);
      const res = response?.data?.data;
      // const newKey = response?.headers['authkey']?.toString();
      // console.log('single-New--Key', newKey);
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
      // console.log('getsingle', decryptedData);

      setFormData({
        date: res?.a_Date || '',
        department: {
          departmentcode: res?.departmentCode || '',
          departmentname: res?.departmentName || '',
        },
        preparedInfo: res?.preparedInfo || null,
        modifiedInfo: res?.modifiedInfo || null,
      });

      /* ===== AUTO CALCULATE ATTENDANCE ===== */
      const rows = res?.lstAttendanceDetailDTO || [];

      // 🔒 lock rule
      const isLocked = rows.some((row) => Number(row.isStatus) === 2);

      // global status set
      setAttendanceStatus(isLocked ? 2 : 0);

      // popup open
      if (isLocked) {
        setOpenLockPopup(true);
      }

      // const list = (res?.lstAttendanceDetailDTO || []).map((item, index) => {
      //   const calc = calculateAttendance({
      //     inTime: item?.inTime,
      //     outTime: item?.outTime,
      //     date: res?.a_Date,
      //     editRow: item, // shiftInTime / shiftOutTime yahin se
      //     enviroData: enviroData, // tumhara enviro config
      //   });

      //   return {
      //     ...item,
      //     id: index + 1,

      //     // calculated values
      //     lateMinutes: calc.lateTime || 0,
      //     lateType: calc.lateType || '',

      //     otMinutesActual: calc.ot || 0,
      //     otMinutesApproved: calc.otMinutesApproved || 0,

      //     otHours: calc.otHours || '0:00',
      //     otHoursApproved: calc.otHoursApproved || '0:00',

      //     outDate: calc.outDate || item.outDate,
      //   };
      // });
      const list = (res?.lstAttendanceDetailDTO || []).map((item, index) => ({
        ...item,
        id: index + 1,
      }));
      setAttendanceData(list);
      // const list = (res?.lstAttendanceDetailDTO || []).map((item, index) => ({
      //   ...item,
      //   id: index + 1,
      //   lateMinutes: Number(item.lateMinutes ?? 0),
      //   otMinutesActual: Number(item.otMinutesActual ?? 0),
      //   otMinutesApproved: Number(item.otMinutesApproved ?? 0),
      // }));
      // console.log('List', list);
      // setAttendanceData(list);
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
      console.log('allpayload', payload);
      // const encryptedData = encryptData(payload, secretKey);
      // const sendData = { data: encryptedData };
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getAllAttendanceEntryMaster(payload, config);
      console.log('respponse', response);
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
    { field: 'a_date', headerName: 'Date', flex: 1 },
    { field: 'departmentname', headerName: 'Department', flex: 2 },
  ];
  const formatTimeWithDot = (time) => {
    if (!time) return time;
    return time.replace(':', '.');
  };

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
        const payload = {
          a_Date: convertDateToUnixTimestamp(formData?.date).toString(),
          departmentCode: formData?.department?.departmentcode,
          departmentName: formData?.department?.departmentname,
          preparedInfo: null,
          modifiedInfo: null,
          lstAttendanceDetailDTO: attendanceData.map(
            ({
              id,
              inTime,
              outTime,
              lateHours,
              otHoursActual,
              otHoursApproved,
              ...rest
            }) => ({
              ...rest,
              inTime: formatTimeWithDot(inTime),
              outTime: formatTimeWithDot(outTime),
              lateHours: formatTimeWithDot(lateHours),
              otHoursActual: formatTimeWithDot(otHoursActual),
              otHoursApproved: formatTimeWithDot(otHoursApproved),
            })
          ),

          modifyReasonMdlDTO: {
            keyCode: null,
            keyValue: null,
            mode: 'Save',
            remark: null,
            lstCancelReason: null,
          },
        };
        console.log('Payload', payload);
        // const encryptedData = encryptData(payload, secretKey);
        // const sendData = { data: encryptedData };
        const config = {
          headers: {
            // authKey: authData?.loginResponse?.authKey,
            Authorization: token,
          },
        };
        const res = await saveAttendanceEntryMaster(payload, config);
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
      const res = await deleteAttendanceEntryMaster(
        selectedRow,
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
      const res = await saveAttendanceEntryMaster(
        {
          // code: selectedRow,
          a_Date: convertDateToUnixTimestamp(formData?.date),
          departmentCode: formData?.department?.departmentcode,
          departmentName: formData?.department?.departmentname,
          preparedInfo: null,
          modifiedInfo: null,
          lstAttendanceDetailDTO: attendanceData.map(
            ({
              id,
              inTime,
              outTime,
              lateHours,
              otHoursActual,
              otHoursApproved,
              ...rest
            }) => ({
              ...rest,
              inTime: formatTimeWithDot(inTime),
              outTime: formatTimeWithDot(outTime),
              lateHours: formatTimeWithDot(lateHours),
              otHoursActual: formatTimeWithDot(otHoursActual),
              otHoursApproved: formatTimeWithDot(otHoursApproved),
            })
          ),

          modifyReasonMdlDTO: {
            keyCode: null,
            keyValue: null,
            mode: 'Save',
            remark: null,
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
      date: '',
      department: '',
      preparedInfo: null,
      modifiedInfo: null,
    });
    setOpenLockPopup(false);
    setAttendanceStatus(0);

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
      console.log('dis', response);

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
  const departmentHook = useMasterAutocomplete(
    getDepartmentData,
    'departmentname',
    config,
    isDisabled
  );

  // useEffect(() => {
  //   if (
  //     !modalData.inTime ||
  //     !modalData.outTime ||
  //     !formData?.date ||
  //     !editRow
  //   ) {
  //     return;
  //   }

  //   const baseDate = dayjs(formData.date, 'YYYY-MM-DD');

  //   /* ===== Shift Times ===== */
  //   const [inH, inM] = editRow.shiftInTime.split('.');
  //   const [outH, outM] = editRow.shiftOutTime.split('.');

  //   const shiftIn = baseDate.hour(+inH).minute(+inM || 0);
  //   let shiftOut = baseDate.hour(+outH).minute(+outM || 0);

  //   // 🌙 Night shift
  //   if (shiftOut.isBefore(shiftIn)) {
  //     shiftOut = shiftOut.add(1, 'day');
  //   }

  //   /* ===== Actual In / Out ===== */
  //   const actualIn = dayjs(
  //     `${baseDate.format('YYYY-MM-DD')} ${modalData.inTime}`,
  //     'YYYY-MM-DD HH:mm'
  //   );

  //   let actualOut = dayjs(
  //     `${baseDate.format('YYYY-MM-DD')} ${modalData.outTime}`,
  //     'YYYY-MM-DD HH:mm'
  //   );

  //   if (actualOut.isBefore(actualIn)) {
  //     actualOut = actualOut.add(1, 'day');
  //   }

  //   /* ===== OUT DATE ===== */
  //   const outDate = actualOut.format('YYYY-MM-DD');

  //   /* ===== IN LATE ===== */
  //   let lateMinutes = 0;
  //   const inDiff = actualIn.diff(shiftIn, 'minute');

  //   if (inDiff > enviroData?.inlateminutes) {
  //     lateMinutes = inDiff;
  //   }

  //   /* ===== OUT EARLY ===== */
  //   let earlyMinutes = 0;
  //   const outDiff = shiftOut.diff(actualOut, 'minute');

  //   if (outDiff > enviroData?.outearlyminutes) {
  //     earlyMinutes = outDiff;
  //   }
  //   /* ===== LATE TYPE ===== */
  //   let lateType = '';
  //   if (lateMinutes && earlyMinutes) {
  //     lateType = 'IO';
  //   } else if (lateMinutes) {
  //     lateType = 'I';
  //   } else if (earlyMinutes) {
  //     lateType = 'O';
  //   }

  //   /* ================= OT CALCULATION ================= */
  //   // let otMinutes = actualOut.diff(shiftOut, 'minute');
  //   // if (otMinutes < 0) otMinutes = 0;

  //   // const maxOTMinutes = enviroData.maxothours * 60; // 16h
  //   // const giftOTMinutes = enviroData.othoursequalsmaxot * 60; // 14h

  //   // if (otMinutes >= giftOTMinutes) {
  //   //   otMinutes = maxOTMinutes;
  //   // }

  //   // if (otMinutes > maxOTMinutes) {
  //   //   otMinutes = maxOTMinutes;
  //   // }
  //   // 👉 Step 1: Actual OT (raw)
  //   let otMinutesActual = actualOut.diff(shiftOut, 'minute');
  //   if (otMinutesActual < 0) otMinutesActual = 0;

  //   // 👉 Step 2: Approved OT (gift + cap)
  //   let otMinutesApproved = otMinutesActual;

  //   const maxOTMinutes = enviroData.maxothours * 60; // 16h = 960
  //   const giftOTMinutes = enviroData.othoursequalsmaxot * 60; // 14h = 840

  //   // 🎁 Gift rule
  //   if (otMinutesActual >= giftOTMinutes) {
  //     otMinutesApproved = maxOTMinutes;
  //   }

  //   // 🔒 Max cap
  //   if (otMinutesApproved > maxOTMinutes) {
  //     otMinutesApproved = maxOTMinutes;
  //   }
  //   /* ===== SUM LATE + EARLY ===== */
  //   const totalLateTime = lateMinutes + earlyMinutes;
  //   setModalData((prev) => ({
  //     ...prev,
  //     outDate,
  //     lateTime: totalLateTime,
  //     lateTimeHour: minutesToHours(totalLateTime),
  //     lateType: lateType,
  //     ot: otMinutesActual,
  //     otHours: minutesToHours(otMinutesActual),
  //     otMinutesApproved: otMinutesApproved,
  //     otHoursApproved: minutesToHours(otMinutesApproved),

  //     // future use
  //     // earlyMinutes
  //   }));
  // }, [modalData.inTime, modalData.outTime, formData.date, editRow, enviroData]);

  // useEffect(() => {
  //   console.log('Mai Chala bro');
  //   if (
  //     !modalData.inTime ||
  //     !modalData.outTime ||
  //     !formData?.date ||
  //     !editRow ||
  //     !enviroData
  //   ) {
  //     return;
  //   }
  //   console.log('Mai Chala bro1222222');
  //   const baseDate = dayjs(formData.date, 'YYYY-MM-DD', true);
  //   if (!baseDate.isValid()) return;

  //   /* ===== Shift Times ===== */
  //   const [inH, inM] = editRow.shiftInTime.split('.');
  //   const [outH, outM] = editRow.shiftOutTime.split('.');

  //   const shiftIn = baseDate.hour(+inH).minute(+inM || 0);
  //   let shiftOut = baseDate.hour(+outH).minute(+outM || 0);

  //   if (shiftOut.isBefore(shiftIn)) {
  //     shiftOut = shiftOut.add(1, 'day');
  //   }

  //   /* ===== Actual In / Out ===== */
  //   const actualIn = dayjs(
  //     `${baseDate.format('YYYY-MM-DD')} ${modalData.inTime}`,
  //     'YYYY-MM-DD HH:mm',
  //     true
  //   );

  //   let actualOut = dayjs(
  //     `${baseDate.format('YYYY-MM-DD')} ${modalData.outTime}`,
  //     'YYYY-MM-DD HH:mm',
  //     true
  //   );

  //   if (!actualIn.isValid() || !actualOut.isValid()) return;

  //   if (actualOut.isBefore(actualIn)) {
  //     actualOut = actualOut.add(1, 'day');
  //   }

  //   /* ===== OUT DATE ===== */
  //   const outDate = actualOut.format('YYYY-MM-DD');

  //   /* ===== IN LATE ===== */
  //   let lateMinutes = 0;
  //   const inDiff = actualIn.diff(shiftIn, 'minute');
  //   if (inDiff > enviroData.inlateminutes) lateMinutes = inDiff;

  //   /* ===== OUT EARLY ===== */
  //   let earlyMinutes = 0;
  //   const outDiff = shiftOut.diff(actualOut, 'minute');
  //   if (outDiff > enviroData.outearlyminutes) earlyMinutes = outDiff;

  //   let lateType = '';
  //   if (lateMinutes && earlyMinutes) lateType = 'IO';
  //   else if (lateMinutes) lateType = 'I';
  //   else if (earlyMinutes) lateType = 'O';

  //   /* ===== OT ===== */
  //   let otMinutesActual = actualOut.diff(shiftOut, 'minute');
  //   if (otMinutesActual < 0) otMinutesActual = 0;

  //   const maxOTMinutes = enviroData.maxothours * 60;
  //   const giftOTMinutes = enviroData.othoursequalsmaxot * 60;

  //   let otMinutesApproved = otMinutesActual;
  //   if (otMinutesActual >= giftOTMinutes) {
  //     otMinutesApproved = maxOTMinutes;
  //   }
  //   if (otMinutesApproved > maxOTMinutes) {
  //     otMinutesApproved = maxOTMinutes;
  //   }

  //   const totalLateTime = lateMinutes + earlyMinutes;

  //   setModalData((prev) => ({
  //     ...prev,
  //     outDate, // ✅ ALWAYS calculated
  //     lateTime: totalLateTime,
  //     lateTimeHour: minutesToHours(totalLateTime),
  //     lateType,
  //     ot: otMinutesActual,
  //     otHours: minutesToHours(otMinutesActual),
  //     otMinutesApproved,
  //     otHoursApproved: minutesToHours(otMinutesApproved),
  //   }));
  // }, [modalData.inTime, modalData.outTime, formData.date, editRow, enviroData]);

  const columns = [
    { field: 'id', headerName: 'S.No', flex: 0.1 },
    {
      field: 'actions',
      headerName: 'Edit',
      flex: 0.1,
      sortable: false,
      renderCell: (params) => {
        const row = params.row;

        const isLocked =
          !!row.leaveDocId ||
          !!row.tourDocId ||
          !!row.salaryDocId ||
          isDisabled;

        return (
          <Tooltip
            title={isLocked ? 'Attendance Locked' : 'Edit Attendance'}
            arrow
          >
            <span>
              <IconButton
                size="small"
                color="primary"
                disabled={isLocked}
                onClick={() => handleEditClick(row)}
              >
                <Edit fontSize="small" />
              </IconButton>
            </span>
          </Tooltip>
        );
      },
    },

    { field: 'empName', headerName: 'Employee Name', flex: 1 },
    { field: 'empManualCode', headerName: 'Employee Code', flex: 0.7 },
    { field: 'shiftName', headerName: 'Shift', flex: 0.5 },
    { field: 'attendanceStatusName', headerName: 'Status', flex: 0.5 },
    { field: 'inTime', headerName: 'In-Time', flex: 0.5 },
    { field: 'outTime', headerName: 'Out-Time', flex: 0.5 },
    { field: 'outDate', headerName: 'Out-Date', flex: 0.5 },
    { field: 'lateMinutes', headerName: 'Late(min)', flex: 0.5 },
    { field: 'otMinutesActual', headerName: 'OT(min)', flex: 0.5 },
  ];
  const calculateAttendance = ({
    inTime,
    outTime,
    date,
    editRow,
    enviroData,
  }) => {
    if (!inTime || !outTime || !date || !editRow || !enviroData) return {};

    const baseDate = dayjs(date);

    /* ===== Shift Time ===== */
    const [inH, inM] = editRow.shiftInTime.split('.');
    const [outH, outM] = editRow.shiftOutTime.split('.');

    const shiftIn = baseDate
      .hour(+inH)
      .minute(+inM || 0)
      .second(0);
    let shiftOut = baseDate
      .hour(+outH)
      .minute(+outM || 0)
      .second(0);

    if (shiftOut.isBefore(shiftIn)) {
      shiftOut = shiftOut.add(1, 'day');
    }

    /* ===== Actual Time ===== */
    const actualIn = dayjs(
      `${baseDate.format('YYYY-MM-DD')} ${inTime}`,
      'YYYY-MM-DD HH:mm'
    );

    let actualOut = dayjs(
      `${baseDate.format('YYYY-MM-DD')} ${outTime}`,
      'YYYY-MM-DD HH:mm'
    );

    if (actualOut.isBefore(actualIn)) {
      actualOut = actualOut.add(1, 'day');
    }

    /* ===== Grace-based Late / Early ===== */

    // IN late
    const actualInLate = Math.max(actualIn.diff(shiftIn, 'minute'), 0);
    const isInLate = actualInLate > enviroData.inlateminutes;
    const lateMinutes = isInLate ? actualInLate : 0;

    // OUT early
    const actualOutEarly = Math.max(shiftOut.diff(actualOut, 'minute'), 0);
    const isOutLate = actualOutEarly > enviroData.outearlyminutes;
    const earlyMinutes = isOutLate ? actualOutEarly : 0;

    /* ===== Late Type (correct meaning) ===== */
    let lateType = '';
    if (isInLate && isOutLate) lateType = 'IO';
    else if (isInLate) lateType = 'I';
    else if (isOutLate) lateType = 'O';

    /* ===== OT ===== */
    // const otMinutesActual = Math.max(actualOut.diff(shiftOut, 'minute'), 0);

    // const maxOTMinutes = enviroData.maxothours * 60;
    // const giftOTMinutes = enviroData.othoursequalsmaxot * 60;

    // let otMinutesApproved = otMinutesActual;

    // if (otMinutesActual >= giftOTMinutes) {
    //   otMinutesApproved = maxOTMinutes;
    // }

    // if (otMinutesApproved > maxOTMinutes) {
    //   otMinutesApproved = maxOTMinutes;
    // }
    /* ===== OT ===== */
    // const otMinutesActual = Math.max(actualOut.diff(shiftOut, 'minute'), 0);

    //new
    const otMinutesActual =
      editRow?.isOt === '0'
        ? 0
        : Math.max(actualOut.diff(shiftOut, 'minute'), 0);
    const maxOTMinutes = enviroData.maxothours * 60;
    const giftOTMinutes = enviroData.othoursequalsmaxot * 60;

    let otMinutesApproved = null;
    let otHoursApproved = null;

    if (!enviroData.ismannualot) {
      let approved = otMinutesActual;

      if (otMinutesActual >= giftOTMinutes) {
        approved = maxOTMinutes;
      }

      if (approved > maxOTMinutes) {
        approved = maxOTMinutes;
      }

      otMinutesApproved = approved;
      otHoursApproved = minutesToHours(approved);
    }

    /* ===== Result ===== */
    return {
      outDate: actualOut.format('YYYY-MM-DD'),

      lateTime: lateMinutes + earlyMinutes,
      lateTimeHour: minutesToHours(lateMinutes + earlyMinutes),

      lateType, // I | O | IO

      ot: otMinutesActual,
      otHours: minutesToHours(otMinutesActual),

      otMinutesApproved, // null if ismanualot === true
      otHoursApproved, // null if ismanualot === true
    };
  };

  // const calculateAttendance = ({
  //   inTime,
  //   outTime,
  //   date,
  //   editRow,
  //   enviroData,
  // }) => {
  //   if (!inTime || !outTime || !date || !editRow || !enviroData) return {};

  //   const baseDate = dayjs(date);

  //   const [inH, inM] = editRow.shiftInTime.split('.');
  //   const [outH, outM] = editRow.shiftOutTime.split('.');

  //   const shiftIn = baseDate.hour(+inH).minute(+inM || 0);
  //   let shiftOut = baseDate.hour(+outH).minute(+outM || 0);
  //   if (shiftOut.isBefore(shiftIn)) shiftOut = shiftOut.add(1, 'day');

  //   const actualIn = dayjs(
  //     `${baseDate.format('YYYY-MM-DD')} ${inTime}`,
  //     'YYYY-MM-DD HH:mm'
  //   );
  //   let actualOut = dayjs(
  //     `${baseDate.format('YYYY-MM-DD')} ${outTime}`,
  //     'YYYY-MM-DD HH:mm'
  //   );
  //   if (actualOut.isBefore(actualIn)) actualOut = actualOut.add(1, 'day');

  //   const lateMinutes = Math.max(actualIn.diff(shiftIn, 'minute'), 0);
  //   const earlyMinutes = Math.max(shiftOut.diff(actualOut, 'minute'), 0);

  //   let lateType = '';
  //   if (lateMinutes && earlyMinutes) lateType = 'IO';
  //   else if (lateMinutes) lateType = 'I';
  //   else if (earlyMinutes) lateType = 'O';

  //   const otMinutesActual = Math.max(actualOut.diff(shiftOut, 'minute'), 0);

  //   const maxOTMinutes = enviroData.maxothours * 60;
  //   const giftOTMinutes = enviroData.othoursequalsmaxot * 60;

  //   let otMinutesApproved = otMinutesActual;
  //   if (otMinutesActual >= giftOTMinutes) otMinutesApproved = maxOTMinutes;
  //   if (otMinutesApproved > maxOTMinutes) otMinutesApproved = maxOTMinutes;

  //   return {
  //     outDate: actualOut.format('YYYY-MM-DD'),
  //     lateTime: lateMinutes + earlyMinutes,
  //     lateTimeHour: minutesToHours(lateMinutes + earlyMinutes),
  //     lateType,
  //     ot: otMinutesActual,
  //     otHours: minutesToHours(otMinutesActual),
  //     otMinutesApproved,
  //     otHoursApproved: minutesToHours(otMinutesApproved),
  //   };
  // };

  const handleChange = (e) => {
    const { name, value } = e.target;

    setErrors((prev) => ({ ...prev, [name]: '' }));

    setModalData((prev) => {
      const updatedData = {
        ...prev,
        [name]: value,
      };

      // ✅ Only calculate when inTime or outTime changes
      if (
        (name === 'inTime' || name === 'outTime') &&
        updatedData.inTime &&
        updatedData.outTime &&
        editRow &&
        enviroData &&
        formData?.date
      ) {
        const calc = calculateAttendance({
          inTime: updatedData.inTime,
          outTime: updatedData.outTime,
          date: formData.date,
          editRow,
          enviroData,
        });

        return {
          ...updatedData,
          ...calc,
        };
      }

      return updatedData;
    });
  };

  console.log('EnviroData', enviroData);
  const getEnviro = async () => {
    const config = {
      headers: {
        Authorization: token,
      },
    };

    try {
      const res = await getEnviroApi(config);
      console.log('res', res);
      setEnviroData(res?.data?.data);
    } catch (error) {
      console.log('error', error);
      showToast('error', 'Failed to fetch enviro');
    }
  };

  useEffect(() => {
    getEnviro();
  }, []);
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
          console.log('length', attendanceData?.length);
          if (Object.keys(errors).length > 0) {
            // console.log('Please fill all required fields');
            // showToast('info', 'Please fill all required fields');
            const firstErrorMessage = Object.values(errors)[0];
            // showToast('error', firstErrorMessage);
            toast.error(firstErrorMessage);
            return;
          }
          if (!attendanceData || attendanceData.length === 0) {
            showStatusModal(
              'Attendance data is empty. Please fill attendance first.'
            );

            return;
          }
          // ✅ NEW CHECK
          const hasRequestedLeave = attendanceData.some(
            (row) => row.leaveStatusCode === '0'
          );

          console.log('HasReq', hasRequestedLeave);
          if (hasRequestedLeave) {
            showStatusModal(
              'Some leave requests are pending. Please approve or reject them before saving.'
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
    [formData, attendanceData, selectedRow, isAttendanceLocked]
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
      console.log('res=modify', res);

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

  const [loading, setLoading] = useState(false);

  const handleFillAttendance = async () => {
    if (loading) return;

    const toastId = toast.loading('Processing Attendance...', {
      style: {
        borderRadius: '10px',
        background: '#0B3C5D',
        color: '#fff',
        fontSize: '14px',
        fontWeight: 500,
      },
    });

    const config = {
      headers: {
        Authorization: token,
      },
    };

    const params = {
      departmentCode: formData?.department?.departmentcode,
      attendanceDateUnix: convertDateToUnixTimestamp(formData?.date),
    };

    try {
      setLoading(true);

      const res = await fillAttendanceAPI(params, config);
      console.log('res', res);
      if (res?.data?.status === 'fail') {
        showStatusModal(res?.data?.error[0]?.description);
        setAttendanceData([]);
      } else if (res?.data?.status === 'success') {
        // setAttendanceData(res?.data?.data || []);
        const list = (res?.data?.data || []).map((item, index) => ({
          ...item,
          id: index + 1,
        }));
        setAttendanceData(list);

        // const list = (res?.data?.data || []).map((item, index) => {
        //   const calc = calculateAttendance({
        //     inTime: item.inTime,
        //     outTime: item.outTime,
        //     date: res?.a_Date,
        //     editRow: item, // shiftInTime / shiftOutTime yahin se
        //     enviroData: enviroData, // tumhara enviro config
        //   });

        //   return {
        //     ...item,
        //     id: index + 1,

        //     // calculated values
        //     lateMinutes: calc.lateTime || 0,
        //     lateType: calc.lateType || '',

        //     otMinutesActual: calc.ot || 0,
        //     otMinutesApproved: calc.otMinutesApproved || 0,

        //     otHours: calc.otHours || '0:00',
        //     otHoursApproved: calc.otHoursApproved || '0:00',

        //     outDate: calc.outDate || item.outDate,
        //   };
        // });

        // setAttendanceData(list);

        if (list.length === 0) {
          // toast.success('No Record Found');
          showToast('success', 'No Record Found');
        } else {
          showToast('success', 'Attendance Filled Successfully');
          // toast.success('Attendance Filled Successfully');
        }
      } else {
        // toast.error(res?.data?.error || 'Something went wrong');
        showToast('error', 'Something went wrong');
      }
    } catch (error) {
      console.error(error);
      // toast.error('Failed to fill attendance');
      showToast('error', 'Failed to fill attendance');
    } finally {
      setLoading(false);
      toast.dismiss(toastId);
    }
  };

  // const handleFillAttendance = async (autoData = null) => {
  //   if (loading) return;

  //   const finalDate = autoData?.date || formData?.date;
  //   const finalDeptCode =
  //     autoData?.departmentcode || formData?.department?.departmentcode;

  //   if (!finalDate || !finalDeptCode) {
  //     toast.error('Please select Date & Department');
  //     return;
  //   }

  //   const toastId = toast.loading('Processing Attendance...', {
  //     style: {
  //       borderRadius: '10px',
  //       background: '#0B3C5D',
  //       color: '#fff',
  //       fontSize: '14px',
  //       fontWeight: 500,
  //     },
  //   });

  //   const config = {
  //     headers: { Authorization: token },
  //   };

  //   const params = {
  //     departmentCode: finalDeptCode,
  //     attendanceDateUnix: convertDateToUnixTimestamp(finalDate),
  //   };

  //   try {
  //     setLoading(true);

  //     const res = await fillAttendanceAPI(params, config);

  //     if (res?.data?.status === 'success') {
  //       const list = (res?.data?.data || []).map((item, index) => ({
  //         ...item,
  //         id: index + 1,
  //       }));

  //       setAttendanceData(list);

  //       list.length === 0
  //         ? toast.success('No Record Found')
  //         : toast.success('Attendance Filled Successfully');
  //     } else {
  //       toast.error(res?.data?.error || 'Something went wrong');
  //     }
  //   } catch (error) {
  //     console.error(error);
  //     toast.error('Failed to fill attendance');
  //   } finally {
  //     setLoading(false);
  //     toast.dismiss(toastId);
  //   }
  // };

  const NoRecordsOverlay = () => {
    return (
      <Box
        sx={{
          height: '100%',
          minHeight: 100,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          gap: 1.5,
          color: '#5f6f7a',
        }}
      >
        {/* <Inbox sx={{ fontSize: 25, color: '#9db4c0' }} /> */}
        <Typography variant="subtitle1" fontWeight={600}>
          No Records Found
        </Typography>
        <Typography variant="caption">
          Please select Date & Department or Fill Attendance
        </Typography>
      </Box>
    );
  };

  const MobileNoRecords = () => {
    return (
      <Box
        sx={{
          mt: 4,
          mx: 2,
          p: 3,
          borderRadius: 2,
          border: '1px dashed #a6beca',
          bgcolor: '#f5f9fc',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 1.5,
          textAlign: 'center',
        }}
      >
        <Typography variant="subtitle1" fontWeight={600}>
          No Records Found
        </Typography>
        <Typography variant="caption" color="text.secondary">
          Please select Date & Department or fill attendance
        </Typography>
      </Box>
    );
  };

  useEffect(() => {
    if (!open || !token) return;

    const fetchData = async () => {
      // setLoading(true);
      // console.lof('Hi shubha,m');
      try {
        // dono API call parallel
        const config = {
          headers: {
            Authorization: token,
          },
        };
        const params = {
          isRestDay: editRow?.isRestDay,
          isHoliday: editRow?.isHoliday,
          isPresentOnRestday: editRow?.isPresentOnRestDay,
          isPresentOnHoliday: editRow?.isPresentOnHoliday,
        };
        const [shiftRes, attendanceRes] = await Promise.all([
          getShifthelp(config),
          getAttendanceStatusHelp(params, config),
        ]);
        console.log('attendanceRes', attendanceRes);

        // response set karna
        setShiftData(shiftRes?.data?.data || []);
        setAttendanceHelpData(attendanceRes?.data?.data || []);
      } catch (error) {
        console.log('API error:', error);
      } finally {
        // setLoading(false);
      }
    };

    fetchData();
  }, [open, token]);
  const handleEditClick = (row) => {
    setEditRow(row);
    setModalData({
      employeeName: row?.empName,
      manualCode: row?.empManualCode,
      shift: {
        code: row?.shiftCode,
        name: row?.shiftName,
        manualCode: row?.shiftName,
      },
      attendanceStatus: {
        code: row?.attendanceStatusCode,
        name: row?.attendanceStatusName,
        manualCode: row?.attendanceStatusName,
        typeCode: row?.attendanceTypeCode,
        presentValue: row?.presentValue,
        absentValue: row?.absentValue,
        leaveValue: row?.leaveValue,
      },
      inTime: row.inTime?.replace('.', ':'),
      outTime: row.outTime?.replace('.', ':'),
      outDate: row?.outDate,
      lateTime: row?.lateMinutes,
      ot: row?.otMinutesActual,
      lateType: row?.lateType,
    });
    setOpen(true);
  };
  const validateAttendanceForm = (data) => {
    const errors = {};

    if (!data?.inTime) {
      errors.inTime = 'In-Time is required';
    }

    if (!data?.outTime) {
      errors.outTime = 'Out-Time is required';
    }
    if (!data?.employeeName) {
      errors.employeeName = 'employee Name is required';
    }
    if (!data?.shift) {
      errors.shift = 'Shift is required';
    }
    if (!data?.attendanceStatus) {
      errors.attendanceStatus = 'Status is required';
    }

    return errors;
  };

  const handleUpdateAttendance = () => {
    if (!editRow) return;

    const validationErrors = validateAttendanceForm(modalData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);

      const firstErrorMessage = Object.values(validationErrors)[0];
      toast.error(firstErrorMessage);

      return;
    }

    setAttendanceData((prev) =>
      prev.map((item) =>
        item.id === editRow.id
          ? {
              ...item,
              attendanceStatusCode: modalData?.attendanceStatus?.code,
              attendanceStatusName: modalData?.attendanceStatus?.manualCode,
              attendanceTypeCode: modalData?.attendanceStatus?.typeCode,
              presentValue: modalData?.attendanceStatus?.presentValue,
              absentValue: modalData?.attendanceStatus?.absentValue,
              leaveValue: modalData?.attendanceStatus?.leaveValue,
              isStatus: '1',
              shiftCode: modalData?.shift?.code,
              shiftName: modalData?.shift?.manualCode,

              inTime: modalData?.inTime,
              outTime: modalData?.outTime,
              outDate: modalData?.outDate,
              otMinutesActual: modalData?.ot,
              otMinutesApproved: modalData?.otMinutesApproved,
              otHoursActual: modalData?.otHours,
              otHoursApproved: modalData?.otHoursApproved,
              lateMinutes: modalData?.lateTime,
              lateHours: modalData?.lateTimeHour,
              lateType: modalData?.lateType,
              // isPresentOnRestDay: null,
              // isPresentOnHoliday: null,
              // isPresentStatus: '1',
            }
          : item
      )
    );

    setOpen(false);
    setEditRow(null);
  };
  const minutesToHours = (minutes) => {
    if (!minutes || minutes <= 0) return '00:00';

    const hrs = Math.floor(minutes / 60);
    const mins = minutes % 60;

    return `${String(hrs).padStart(2, '0')}:${String(mins).padStart(2, '0')}`;
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />

      <Box sx={{ flexGrow: 1, backgroundColor: '#ECF0F1', minHeight: '100vh' }}>
        <DmTopBar
          title="Daily Attendance Entry"
          mode={mode}
          onAction={handleAction}
          onSearchClick={handleSearchClick}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          hasPermission={true}
          isLocked={attendanceStatus === 2}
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
                    <Grid item xs={12} sm={6} md={3}>
                      <DatePicker
                        label="Date"
                        value={formData.date ? dayjs(formData.date) : null}
                        // disabled={isDisabled}
                        disabled={isDisabled || !!selectedRow}
                        onChange={handleDateChange}
                        format="DD-MMM-YYYY"
                        maxDate={dayjs()}
                        slotProps={{
                          textField: {
                            // ...registerTextField(26),
                            size: 'small',
                            fullWidth: true,
                            variant: 'outlined',
                            error: !!formErrors.date,
                            required: true,
                          },
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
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
                    <Grid item xs={false} sm={2} md={4} />
                    <Grid
                      item
                      xs={12}
                      sm={6}
                      md={2}
                      textAlign={{ xs: 'left', md: 'right' }}
                    >
                      <Tooltip
                        title={
                          isFillAttendanceDisabled
                            ? 'Please select Date and Department'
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
                            //  onClick={() => handleFillAttendance()}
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
                            Fill Attendance
                          </Button>
                        </span>
                      </Tooltip>
                    </Grid>
                  </Grid>
                </Paper>
                {/* ===== Employee Details ===== */}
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

                  {isMobile ? (
                    <Box sx={{ mt: 2 }}>
                      {filteredattendanceData.length > 0 ? (
                        <MobileCard
                          attendanceData={filteredattendanceData}
                          handleEditClick={handleEditClick}
                          isAttendanceLocked={isAttendanceLocked}
                        />
                      ) : (
                        <MobileNoRecords />
                      )}
                    </Box>
                  ) : (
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
                        getRowId={(row) => row.id}
                        getRowClassName={(params) => {
                          if (params.row.leaveStatusCode === '0')
                            return 'status-requested';
                          if (params.row.leaveStatusCode === '2')
                            return 'status-approved';
                          if (params.row.leaveStatusCode === '1')
                            return 'status-rejected';
                          return '';
                        }}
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
                          /* ===== STATUS COLORS ===== */

                          '& .status-requested': {
                            backgroundColor: '#fff3cd',
                          },
                          '& .status-approved': {
                            backgroundColor: '#d4edda',
                          },
                          '& .status-rejected': {
                            backgroundColor: '#f8d7da',
                          },

                          /* ✅ selected row fix */
                          '& .status-requested.Mui-selected': {
                            backgroundColor: '#fff3cd !important',
                          },
                          '& .status-approved.Mui-selected': {
                            backgroundColor: '#d4edda !important',
                          },
                          '& .status-rejected.Mui-selected': {
                            backgroundColor: '#f8d7da !important',
                          },

                          /* hover */
                          '& .status-requested:hover': {
                            backgroundColor: '#ffe69c',
                          },
                          '& .status-approved:hover': {
                            backgroundColor: '#b7ebc6',
                          },
                          '& .status-rejected:hover': {
                            backgroundColor: '#f1aeb5',
                          },

                          // pointerEvents: isAttendanceLocked ? 'none' : 'auto',
                          // opacity: isAttendanceLocked ? 0.6 : 1,
                          /* ===== HEADER ===== */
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
                  )}
                </Paper>
              </LocalizationProvider>
              <Box
                sx={{
                  mt: 2,
                  px: 2,
                  py: 1,
                  borderRadius: 2,
                  border: '1px solid #b0bec5',
                  backgroundColor: '#f9fbfc',
                  display: 'flex',
                  flexWrap: 'wrap',
                  justifyContent: 'space-between',
                  gap: 1,
                }}
              >
                <Typography variant="body2">
                  <Box
                    component="span"
                    sx={{ fontWeight: 500, color: 'text.secondary' }}
                  >
                    Prepared By & Date:
                  </Box>{' '}
                  <Box component="span" sx={{ color: 'text.primary' }}>
                    {formData?.preparedInfo || ''}
                  </Box>
                </Typography>

                <Typography variant="body2">
                  <Box
                    component="span"
                    sx={{ fontWeight: 500, color: 'text.secondary' }}
                  >
                    Modified By & Date:
                  </Box>{' '}
                  <Box component="span" sx={{ color: 'text.primary' }}>
                    {formData?.modifiedInfo || ''}
                  </Box>
                </Typography>
              </Box>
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
        modalTitle="Daily Attendance Entry"
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn="a_date"
        sortfield="a_date"
        headerName={'Date'}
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
      <Dialog
        open={open}
        fullWidth
        maxWidth="sm"
        PaperProps={{
          sx: {
            borderRadius: 2,
          },
        }}
        sx={{ backdropFilter: 'blur(4px)' }}
      >
        <DialogTitle
          sx={{
            bgcolor: '#0B3C5D',
            color: '#fff',
            textAlign: 'center',
            fontWeight: 600,
            py: 1.5,
            fontSize: '20px',
          }}
        >
          Enter Attendance Details
        </DialogTitle>
        <DialogContent sx={{ mt: 2 }}>
          <LocalizationProvider dateAdapter={AdapterDayjs}>
            <Grid container spacing={1.5} sx={{ pt: 0.8 }}>
              <Grid item xs={12} sm={6}>
                <DmTextfield
                  name="employeeName"
                  value={modalData.employeeName}
                  error={!!errors.employeeName}
                  disabled={true}
                  variantMode="outlined"
                  fullWidth
                  size="small"
                  label="Employee Name"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DmTextfield
                  name="manualCode"
                  value={modalData.manualCode}
                  disabled={true}
                  variantMode="outlined"
                  fullWidth
                  size="small"
                  label="Employee Code"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DmAutocomplete
                  options={shiftData || []}
                  getOptionLabel={(option) => option.name}
                  // onOpen={getCountry}
                  value={
                    (shiftData || []).find(
                      (item) =>
                        String(item?.code) === String(modalData?.shift?.code)
                    ) || null
                  }
                  onChange={(event, newValue) => {
                    setModalData((prev) => ({
                      ...prev,
                      shift: newValue,
                    }));
                    setErrors((prev) => ({
                      ...prev,
                      shift: '',
                    }));
                  }}
                  fullWidth
                  // disabled={!isEditable}
                  renderInput={(params) => (
                    <DmTextfield
                      {...params}
                      error={!!errors.shift}
                      // helperText={formErrors.countryCode}
                      label="Shift"
                      sx={{
                        // bgcolor: '#fff',
                        borderRadius: '10px',
                      }}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <DmAutocomplete
                  options={attendanchelpData || []}
                  getOptionLabel={(option) => option.name || ''}
                  value={
                    (attendanchelpData || []).find(
                      (item) =>
                        String(item?.code) ===
                        String(modalData?.attendanceStatus?.code)
                    ) || null
                  }
                  onChange={(event, newValue) => {
                    setModalData((prev) => ({
                      ...prev,
                      attendanceStatus: newValue,
                    }));
                    setErrors((prev) => ({
                      ...prev,
                      attendanceStatus: '',
                    }));
                  }}
                  fullWidth
                  /* 🔹 Multi Column Dropdown */
                  renderOption={(props, option) => (
                    <li {...props}>
                      <Grid container spacing={2}>
                        <Grid item xs={9}>
                          <Typography fontWeight={500}>
                            {option.name}
                          </Typography>
                        </Grid>
                        <Grid item xs={3}>
                          <Typography color="text.secondary">
                            {option.manualCode}
                          </Typography>
                        </Grid>
                      </Grid>
                    </li>
                  )}
                  filterOptions={(options, state) => {
                    const input = state.inputValue.trim().toLowerCase();

                    return options.filter(
                      (option) =>
                        option?.name?.toLowerCase().includes(input) ||
                        option?.manualCode?.toLowerCase().includes(input)
                    );
                  }}
                  renderInput={(params) => (
                    <DmTextfield
                      {...params}
                      error={!!errors.attendanceStatus}
                      label="Status"
                      sx={{
                        borderRadius: '10px',
                      }}
                    />
                  )}
                />
              </Grid>
              {/* <Grid item xs={12} sm={6}>
                <DmAutocomplete
                  options={attendanchelpData || []}
                  getOptionLabel={(option) => option.name}
                  // onOpen={getCountry}
                  value={
                    (attendanchelpData || []).find(
                      (item) =>
                        String(item?.code) ===
                        String(modalData?.attendanceStatus?.code)
                    ) || null
                  }
                  onChange={(event, newValue) => {
                    setModalData((prev) => ({
                      ...prev,
                      attendanceStatus: newValue,
                    }));
                    setErrors((prev) => ({
                      ...prev,
                      attendanceStatus: '',
                    }));
                  }}
                  fullWidth
                  // disabled={!enviroData?.presentOnRestDay}
                  renderInput={(params) => (
                    <DmTextfield
                      {...params}
                      error={!!errors.attendanceStatus}
                      // helperText={formErrors.countryCode}
                      label="Status"
                      sx={{
                        // bgcolor: '#fff',
                        borderRadius: '10px',
                      }}
                    />
                  )}
                />
              </Grid> */}
              <Grid item xs={12} sm={4}>
                <TextField
                  name="inTime"
                  type="time"
                  value={modalData.inTime}
                  onChange={handleChange}
                  // disabled={!(modalData?.attendanceStatus?.manualCode === 'PP')}
                  error={!!errors.inTime}
                  variantMode="outlined"
                  fullWidth
                  size="small"
                  label="In-Time"
                  inputRef={inTimeRef}
                  required
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <TextField
                  name="outTime"
                  type="time"
                  value={modalData.outTime}
                  onChange={handleChange}
                  // disabled={isDisabled}
                  error={!!errors.outTime}
                  helperText={formErrors.outTime}
                  variantMode="outlined"
                  fullWidth
                  size="small"
                  label="Out Time"
                  required
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={4}>
                <DatePicker
                  label="Out Date"
                  value={modalData.outDate ? dayjs(modalData.outDate) : null}
                  disabled
                  format="DD-MMM-YYYY"
                  slotProps={{
                    textField: {
                      size: 'small',
                      fullWidth: true,
                      variant: 'outlined',
                      // error: !!formErrors.outDate,
                    },
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={3}>
                <TextField
                  name="lateTime"
                  // type="time"
                  value={modalData.lateTime}
                  // onChange={handleChange}
                  disabled={true}
                  // disabled={isDisabled}
                  error={!!formErrors.lateTime}
                  helperText={formErrors.lateTime}
                  variantMode="outlined"
                  fullWidth
                  size="small"
                  label="Late(Min)"
                  required
                  InputLabelProps={{
                    shrink: true,
                  }}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <Divider
                          orientation="vertical"
                          flexItem
                          sx={{ mx: 1 }}
                        />
                        <Typography variant="body2" color="text.secondary">
                          {modalData.lateType}
                        </Typography>
                      </InputAdornment>
                    ),
                  }}
                />
              </Grid>
              {/* <Grid item xs={12} sm={3}>
                <DmTextfield
                  name="lateType"
                  value={modalData.lateType}
                  // onChange={handleChange}
                  disabled={true}
                  variantMode="outlined"
                  fullWidth
                  size="small"
                  label="Late Type"
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid> */}
              <Grid item xs={12} sm={2}>
                <DmTextfield
                  name="ot"
                  // type="time"
                  value={modalData.ot}
                  // onChange={handleChange}
                  disabled={true}
                  // disabled={isDisabled}
                  error={!!formErrors.ot}
                  helperText={formErrors.ot}
                  variantMode="outlined"
                  fullWidth
                  size="small"
                  label="OT(Min)"
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
            </Grid>
          </LocalizationProvider>
        </DialogContent>
        <DialogActions
          sx={{
            px: 2,
            pb: 2,
            justifyContent: 'center',
            gap: 1,
          }}
        >
          <Button variant="contained" onClick={handleUpdateAttendance}>
            {isMobile ? 'Ok' : 'Ok'}
          </Button>
          <Button
            onClick={handleClose}
            variant="outlined"
            color="inherit"
            sx={{ px: 3 }}
          >
            Close
          </Button>
        </DialogActions>
      </Dialog>
    </ThemeProvider>
  );
};

export default DailyAttendanceEntry;
