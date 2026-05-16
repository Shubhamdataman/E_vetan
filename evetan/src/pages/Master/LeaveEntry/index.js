import React, { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Container,
  CssBaseline,
  Grid,
  Paper,
  ThemeProvider,
  Typography,
  useMediaQuery,
} from '@mui/material';
import {
  DmTextfield,
  DmAutocomplete,
  showToast,
  DmSearchModal,
  DmConfirmationModal,
  encryptData,
  decryptData,
  // useAuthContext,
  getUnixTimestamp,
  DmTopBar,
  DmPagingHelp,
  useMasterAutocomplete,
  convertDateToUnixTimestamp,
  ModifyReason,
  useDmContext,
  DmPagingAutocomplete,
} from '@dataman-erp/shared';
import { useAuthContext, findMenuItem } from '@dataman-erp/shared-ts';
import {
  deleteLeaveEntry,
  getEmployeesApi,
  getAllLeaveEntry,
  getSingleLeave,
  saveLeaveEntry,
  fetchLeaveByCodeDoc,
  getModifyHistoryApi,
  getModifyReasonsApi,
} from '../../../services/LeaveEntryApis';

import CryptoJS from 'crypto-js';
import { theme } from '../EmployeeMaster/utils';
import { MODES } from '../../../components/ENUMS/index';

import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { useFieldNavigation } from '../../../hooks/useFieldNavigation';
import SectionHeader from './SectionHeader';
import { useLocation } from 'react-router-dom';
import { FIELD_SX } from '../EmployeeMaster/General';
import { useLeaveEntryContext } from '@dataman-erp/contexts';
const LeaveEntry = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;
  const { token, authData, setAuthData } = useAuthContext();
  const userName = authData?.pcsData?.userName;
  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;
  const { formData, setFormData } = useLeaveEntryContext();
  console.log('formDataaaaaa->>', formData);
  const [openCancelModel, setOpenCancelModal] = useState(false);
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };
  const [actionType, setActionType] = useState(null);
  const [historyRows, setHistoryRows] = useState([]);
  const [modifyOptions, setModifyOptions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [docId, setDocId] = useState('');
  const [selectedRow, setSelectedRow] = useState('');
  const [content, setContent] = useState('');
  const isMobile = useMediaQuery('(max-width:600px)');
  const activeOptions = [
    { label: 'First Half', value: 'f' },
    { label: 'Second Half', value: 's' },
  ];
  const totalFields = 10;
  const { registerTextField, registerAutocomplete } =
    useFieldNavigation(totalFields);

  const [formErrors, setFormErrors] = useState({});
  const [mode, setMode] = useState(MODES.BROWSE);
  const isDisabled = mode === MODES.BROWSE;
  const isEmployeeDisabled = mode !== MODES.ADD || !!selectedRow;
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const hasData = !!selectedRow;
  const validateForm = (data) => {
    const errors = {};

    if (!data.employeeName) errors.employeeName = ' Name is required.';
    if (!data.typeOfLeave) errors.typeOfLeave = 'typeOfLeave is required.';
    if (!data.fromDate) errors.fromDate = 'fromdate is required.';
    if (!data.toDate) errors.toDate = 'todate is required.';
    if (!data.remarks) errors.remarks = 'Remarks is required.';
    if (Number(data.presentValue) === 0.5 && !data.fhSh) {
      errors.fhSh = 'Please select First Half or Second Half';
    }

    return errors;
  };
  const handleSelectedOrders = (selectedRows) => {
    console.log('selectedRows', selectedRows);
    handleReset();
    setSelectedRow(selectedRows.docid);
    getdata(selectedRows.docid);
  };
  const handleReset = () => {
    setFormData({
      employeeName: null,
      employeeType: '',
      designation: '',
      department: '',
      typeOfLeave: null,
      fromDate: '',
      toDate: '',
      noOfDays: '',
      remarks: '',
      presentValue: '',
      fhSh: '',
      preparedInfo: null,
      modifiedInfo: null,
    });
    setSelectedRow('');
    setFormErrors({});
  };
  const getdata = async (selectedRow) => {
    try {
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getSingleLeave(selectedRow, config);
      console.log('res->', response);
      setDocId(response?.data?.docId);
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
        employeeName: {
          employeecode: response?.data?.employeeCode,
          employeename: response?.data?.employeeName,
          employeetype: response?.data?.employeeTypeName,
          departmentcode: response?.data?.departmentCode,
          departmentname: response?.data?.departmentName,
          designationcode: response?.data?.designationCode,
          designationname: response?.data?.designationName,
        },
        employeeType: response?.data?.employeeTypeName,
        designation: response.data?.designationName,
        department: response.data?.departmentName,
        typeOfLeave: {
          code: response.data?.leaveNatureCode,
          name: response.data?.leaveNatureName,
          // manualcode: 'COFF',
          // leavenature: 2,
          // presentvalue: 0,
          balancecount: response.data?.balanceLeave,
        },

        fromDate: response.data?.fromDate,
        toDate: response.data?.toDate,
        noOfDays: response.data?.noOfDays,
        remarks: response.data?.remark,
        presentValue: Number(response?.data?.noOfDays) === 0.5 ? 0.5 : 1,
        fhSh: response.data?.halfDayType,
        preparedInfo: response.data?.preparedInfo || null,
        modifiedInfo: response.data?.modifiedInfo || null,
        statusCode: response.data?.statusCode,
      });
    } catch (error) {
      console.log(error);
      showToast('error', 'Failed to fetch data');
    }
  };
  useEffect(() => {
    // if (selectedRow) {
    //   getdata(selectedRow);
    // }
    console.log('formdd', formData);
  }, [formData]);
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
      const response = await getAllLeaveEntry(payload, config);

      return response?.data;
    } catch (error) {
      showToast('error', 'Internal Server error');
      throw error;
    }
  };
  const searchColumns = [
    // { field: 'docid', headerName: 'Doc Id', flex: 1 },
    { field: 'employeename', headerName: 'Name', flex: 1 },
    { field: 'depantmentname', headerName: 'Department', flex: 1 },
    { field: 'employeetypename', headerName: 'Type', flex: 1 },
    { field: 'designationname', headerName: 'Designation', flex: 1 },
    { field: 'attendancename', headerName: 'Leave Type', flex: 1 },
    { field: 'fromdate', headerName: 'From', flex: 1 },
    { field: 'todate', headerName: 'To', flex: 1 },
    { field: 'totaldays', headerName: 'No of days', flex: 1 },
    { field: 'remark', headerName: 'Remark', flex: 1 },
  ];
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
          docId: null,
          v_Date: getUnixTimestamp(),
          employeeName: null,
          employeeCode: formData?.employeeName?.employeecode,
          employeeTypeName: null,
          employeeTypeCode: null,
          departmentCode: formData?.employeeName?.departmentcode,
          departmentName: null,
          designationCode: formData?.employeeName?.designationcode,
          designationName: null,
          leaveNatureCode: formData?.typeOfLeave?.code || '',
          leaveNatureName: null,
          fromDate: convertDateToUnixTimestamp(formData?.fromDate),
          toDate: convertDateToUnixTimestamp(formData?.toDate),
          noOfDays: formData?.noOfDays || '',
          remark: formData?.remarks || '',
          halfDayType: formData?.fhSh || '',
          preparedInfo: formData?.preparedInfo,
          modifiedInfo: formData?.modifiedInfo,
          modifyReasonMdlDTO: {
            keyCode: null,
            keyValue: null,
            mode: 'Save',
            remark: null,
            lstCancelReason: null,
          },
        };
        // const encryptedData = encryptData(payload, secretKey);
        // const sendData = { data: encryptedData };
        const config = {
          headers: {
            // authKey: authData?.loginResponse?.authKey,
            Authorization: token,
          },
        };
        const res = await saveLeaveEntry(payload, config);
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
      const params = {
        code: selectedRow,
        employeeCode: formData?.employeeName?.employeecode,
      };
      const res = await deleteLeaveEntry(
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
      const payload = {
        docId: selectedRow,
        v_Date: getUnixTimestamp(),
        employeeName: null,
        employeeCode: formData?.employeeName?.employeecode,
        employeeTypeName: null,
        employeeTypeCode: null,
        departmentCode: formData?.employeeName?.departmentcode,
        departmentName: null,
        designationCode: formData?.employeeName?.designationcode,
        designationName: null,
        leaveNatureCode: formData?.typeOfLeave?.code || '',
        leaveNatureName: null,
        fromDate: convertDateToUnixTimestamp(formData?.fromDate),
        toDate: convertDateToUnixTimestamp(formData?.toDate),
        noOfDays: formData?.noOfDays || '',
        remark: formData?.remarks || '',
        halfDayType: formData?.fhSh || '',
        preparedInfo: formData?.preparedInfo,
        modifiedInfo: formData?.modifiedInfo,
        modifyReasonMdlDTO: {
          keyCode: data?.reason?.code,
          keyValue: data?.reason?.name,
          mode: 'UPDATE',
          remark: data?.remark || '',
          lstCancelReason: null,
        },
      };
      const res = await saveLeaveEntry(payload, config);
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
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };
  const handleAutoChange = (name, value) => {
    setFormData({ ...formData, [name]: value?.value || '' });
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };
  const handleFromDateChange = (newValue) => {
    setFormData((prev) => {
      const fromDate = newValue ? dayjs(newValue) : null;
      const isHalfDay = prev.presentValue === 0.5;

      // If user selects From Date → auto fill To Date = same date
      const toDate = fromDate;
      const days = isHalfDay
        ? 0.5
        : fromDate && toDate
        ? toDate.diff(fromDate, 'day') + 1
        : '';
      const balance = prev?.typeOfLeave?.balancecount || 0;

      setFormErrors((prevErr) => ({
        ...prevErr,
        noOfDays: validateLeaveBalance(days, balance),
      }));
      return {
        ...prev,
        fromDate,
        toDate,
        noOfDays: days,
        fhSh: isHalfDay ? prev.fhSh : null,
      };
    });
  };
  // const handleToDateChange = (newValue) => {
  //   setFormData((prev) => {

  //     const fromDate = prev.fromDate ? dayjs(prev.fromDate) : null;
  //     const toDate = newValue ? dayjs(newValue) : null;

  //     return {
  //       ...prev,
  //       toDate: toDate ? toDate.toISOString() : null,
  //       noOfDays: fromDate && toDate ? toDate.diff(fromDate, 'day') + 1 : '',
  //     };
  //   });
  // };

  const handleToDateChange = (newValue) => {
    setFormData((prev) => {
      const fromDate = prev.fromDate ? dayjs(prev.fromDate) : null;
      const isHalfDay = prev.presentValue === 0.5;

      // 🔒 Half day: ToDate change allowed Nahi
      if (isHalfDay) {
        return {
          ...prev,
          toDate: prev.fromDate, // Always same
          noOfDays: 0.5, // Fixed
          fhSh: prev.fhSh, // Keep same
        };
      }

      // ✔ Full day logic

      const toDate = newValue ? dayjs(newValue) : null;
      const days = fromDate && toDate ? toDate.diff(fromDate, 'day') + 1 : '';

      const balance = prev?.typeOfLeave?.balancecount || 0;

      setFormErrors((prevErr) => ({
        ...prevErr,
        noOfDays: validateLeaveBalance(days, balance),
      }));

      return {
        ...prev,
        toDate,
        noOfDays: days,
        fhSh: null,
      };
    });
  };

  const isLeaveBalanceInvalid = () => {
    const days = Number(formData.noOfDays);
    const balance = Number(formData?.typeOfLeave?.balancecount);

    if (!balance && balance !== 0) return false;

    return days > balance;
  };

  const handleAction = useCallback(
    async (action) => {
      switch (action) {
        case 'Add':
          setMode(MODES.ADD);
          handleReset();
          break;
        case 'Edit':
          if (formData?.statusCode === '0') {
            setMode(MODES.EDIT);
          } else {
            showToast(
              'info',
              'Edit not allowed for status other then Requested'
            );
          }
          break;
        case 'Delete':
          setActionType('DELETE');
          setContent('Delete the record.');
          setOpenConfirmationModal(true);
          break;
        case 'Save': {
          const errors = validateForm(formData);
          setFormErrors(errors);

          if (Object.keys(errors).length > 0) {
            // console.log('Please fill all required fields');
            showToast('info', 'Please fill all required fields');
            return;
          }
          const fromDate = dayjs(formData.fromDate);
          const toDate = dayjs(formData.toDate);

          if (fromDate && toDate && toDate.isBefore(fromDate)) {
            showToast('error', 'To Date cannot be earlier than From Date');
            return;
          }
          if (isLeaveBalanceInvalid()) {
            showToast(
              'error',
              `Leave balance exceeded. Available: ${formData?.typeOfLeave?.balancecount}`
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
        default:
          break;
      }
    },
    [formData]
  );
  const handleSearchClick = () => {
    setIsSearchModalOpen(true);
  };
  const validateLeaveBalance = (days, balance) => {
    if (!balance && balance !== 0) return '';

    if (Number(days) > Number(balance)) {
      return `Insufficient leave balance (Available: ${balance})`;
    }
    return '';
  };
  const getLeaveBalanceText = () => {
    if (!formData?.typeOfLeave) return '';

    const balance = formData.typeOfLeave.balancecount;

    if (balance === undefined || balance === null) return '';

    return `Available Balance: ${balance} day(s)`;
  };
  const handleTypeOfLeaveChange = (selectedValue) => {
    const present = selectedValue?.presentvalue || 1;
    const balance = selectedValue?.balancecount || 0;

    setFormData((prev) => {
      const fromDate = prev.fromDate ? dayjs(prev.fromDate) : null;
      const toDate =
        present === 0.5 ? fromDate : prev.toDate ? dayjs(prev.toDate) : null;

      // Full day calculation
      const fullDayDays =
        fromDate && toDate ? toDate.diff(fromDate, 'day') + 1 : '';

      const calculatedDays = present === 0.5 ? 0.5 : fullDayDays;

      // Validate balance here
      const balanceError = validateLeaveBalance(calculatedDays, balance);

      // Update errors safely
      setFormErrors((prevErr) => ({
        ...prevErr,
        noOfDays: balanceError,
      }));

      return {
        ...prev,
        typeOfLeave: selectedValue || '',
        presentValue: present,
        toDate: present === 0.5 ? prev.fromDate : prev.toDate,
        noOfDays: calculatedDays,
        fhSh: present === 0.5 ? prev.fhSh : null,
      };
    });
  };

  const fetchTypeOfLeaves = async (data) => {
    console.log('fetchTypeOfLeaves', data);
    const { search, page, pageSize } = data;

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
          order: 'asc',
        },
      ],
      page: page,
      size: pageSize,
    };
    const employeeCode = formData?.employeeName?.employeecode;
    try {
      const leaveTypeRes = await fetchLeaveByCodeDoc(
        payload,
        employeeCode,
        docId,
        config
      );
      console.log('leaveTypeRes', leaveTypeRes);
      return leaveTypeRes?.data;
    } catch (error) {
      console.error('Error in fetching leave types', error);
      showToast('error', 'failed to fetch record');
    }
  };

  const fetchEmployees = async (data) => {
    console.log('fetchEmployees', data);
    const { search, page, pageSize } = data;

    const payload = {
      filters: [
        {
          field: 'employeename',
          operator: 'beginsWith',
          value: search,
          dataType: 'string',
        },
      ],
      sort: [
        {
          field: 'employeename',
          order: 'asc',
        },
      ],
      page: page,
      size: pageSize,
    };
    try {
      const empRes = await getEmployeesApi(payload, config);
      console.log('empRes', empRes);
      return empRes?.data;
    } catch (error) {
      console.error('Error in fetching employees', error);
    }
  };

  const config = {
    headers: {
      Authorization: token,
    },
  };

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
          reason: item?.modifyReason || 'NA',
          remark: item?.remark || 'NA',
          mode: item?.mode || 'NA',
          dateTime: item?.dateTime || 'NA',
          userName: item?.userName || 'NA',
          accountUnit: item?.siteSName || 'NA',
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
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1, backgroundColor: '#ECF0F1', minHeight: '100vh' }}>
        <DmTopBar
          title="Leave Entry"
          mode={mode}
          onAction={handleAction}
          onSearchClick={handleSearchClick}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={topBarPermission}
        />
        <Container maxWidth="lg" sx={{ mt: 2, pb: 2 }}>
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
                  <SectionHeader title="Employee Details" />
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6} md={3}>
                      {/* <DmPagingHelp
                        {...registerTextField(0)}
                        hook={employeeHook}
                        value={formData.employeeName}
                        onChange={(e, v) => {
                          setFormData((prev) => ({
                            ...prev,
                            employeeName: v,
                            employeeType: v?.employeetype || '',
                            designation: v?.designationname || '',
                            department: v?.departmentname || '',
                            typeOfLeave: null, // 👈 RESET
                          }));
                        }}
                        labelField="employeename"
                        placeholder="Search Employee"
                        label="Employee Name"
                        disabled={isEmployeeDisabled}
                        error={!!formErrors.employeeName}
                        required
                      /> */}
                      <DmPagingAutocomplete
                        fetchOptions={fetchEmployees}
                        label="Employee Name"
                        placeholder="Search Employee"
                        value={formData.employeeName}
                        onChange={(_, v) => {
                          console.log('onChange', v);
                          setFormData((prev) => ({
                            ...prev,
                            employeeName: v,
                            employeeType: v?.employeetype || '',
                            designation: v?.designationname || '',
                            department: v?.departmentname || '',
                            typeOfLeave: null, // 👈 RESET
                          }));
                        }}
                        getOptionLabel={(opt) => opt?.employeename ?? ''}
                        isOptionEqualToValue={(a, b) => a?.id === b?.id}
                        pageSize={10}
                        // textFieldSx={FIELD_SX}
                        disabled={isDisabled}
                        id="employeecode"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <DmTextfield
                        {...registerTextField(1)}
                        name="employeeType"
                        value={formData.employeeType}
                        disabled={true}
                        //   error={!!formErrors.name}
                        //   helperText={formErrors.name}

                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="Employee Type"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <DmTextfield
                        {...registerTextField(2)}
                        name="designation"
                        value={formData.designation}
                        //   onChange={handleChange}
                        disabled={true}
                        //   error={!!formErrors.name}
                        //   helperText={formErrors.name}
                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="Designation"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <DmTextfield
                        {...registerTextField(3)}
                        name="department"
                        value={formData.department}
                        //   onChange={handleChange}
                        disabled={true}
                        error={!!formErrors.department}
                        helperText={formErrors.department}
                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="Department"
                      />
                    </Grid>
                  </Grid>
                </Paper>
                <Paper
                  elevation={1}
                  sx={{
                    p: 2,
                    // mb: 3,
                    borderRadius: 2,
                    // border: '1px solid #d0d7de',
                    backgroundColor: '#f9fbfc',
                    border: '1px solid #b0bec5',
                    elevation: 3,
                  }}
                >
                  <SectionHeader title="Leave Details" />
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6} md={3}>
                      {/* <DmPagingHelp
                        hook={leaveHook}
                        value={formData.typeOfLeave}
                        onChange={(e, v) => handleTypeOfLeaveChange(v)}
                        labelField="name"
                        placeholder="Search Type of Leave"
                        label="Type of Leave"
                        disabled={isDisabled || !formData.employeeName}
                        error={!!formErrors.typeOfLeave}
                        required
                      /> */}
                      <DmPagingAutocomplete
                        fetchOptions={fetchTypeOfLeaves}
                        label="Type of Leave"
                        placeholder="Search Type of Leave"
                        value={formData.typeOfLeave}
                        onChange={(_, newValue) => {
                          console.log('handleTypeOfLeaveChange', newValue);

                          handleTypeOfLeaveChange(newValue);
                        }}
                        getOptionLabel={(opt) => opt?.name ?? ''}
                        isOptionEqualToValue={(a, b) => a?.id === b?.id}
                        pageSize={10}
                        // textFieldSx={FIELD_SX}
                        disabled={isDisabled || !formData.employeeName}
                        id="code"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <DatePicker
                        {...registerTextField(6)}
                        label="From Date"
                        value={
                          formData.fromDate ? dayjs(formData.fromDate) : null
                        }
                        // minDate={dayjs()}
                        disabled={isDisabled}
                        onChange={handleFromDateChange}
                        format="DD-MMM-YYYY"
                        slotProps={{
                          textField: {
                            // ...registerTextField(26),
                            size: 'small',
                            fullWidth: true,
                            variant: 'outlined',
                            error: !!formErrors.toDate,
                          },
                          // actionBar: {
                          //   actions: ['clear', 'today'], // 👈 ye add karo
                          // },
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <DatePicker
                        {...registerTextField(7)}
                        label="To Date"
                        value={formData.toDate ? dayjs(formData.toDate) : null}
                        // disabled={isDisabled}
                        disabled={isDisabled || formData.presentValue === 0.5}
                        onChange={handleToDateChange}
                        // minDate={dayjs()}
                        format="DD-MMM-YYYY"
                        slotProps={{
                          textField: {
                            size: 'small',
                            fullWidth: true,
                            variant: 'outlined',
                            error: !!formErrors.toDate,
                          },
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <DmTextfield
                        {...registerTextField(8)}
                        name="noOfDays"
                        value={formData.noOfDays}
                        disabled
                        error={!!formErrors.noOfDays}
                        helperText={
                          formErrors.noOfDays
                            ? formErrors.noOfDays
                            : getLeaveBalanceText()
                        }
                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="No. of Days"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}>
                      <DmAutocomplete
                        {...registerTextField(9)}
                        options={activeOptions}
                        value={
                          activeOptions.find(
                            (opt) => String(opt.value) === String(formData.fhSh)
                          ) || null
                        }
                        onChange={(event, value) =>
                          handleAutoChange('fhSh', value)
                        }
                        fullWidth
                        // disabled={!isEditable}
                        getOptionLabel={(option) => option?.label || ''}
                        isOptionEqualToValue={(option, value) =>
                          option.value === value.value
                        }
                        // disabled={isDisabled}
                        disabled={isDisabled || formData.presentValue !== 0.5}
                        renderInput={(params) => (
                          <DmTextfield
                            {...params}
                            error={!!formErrors.fhSh}
                            // helperText={formErrors.fhSh}
                            variantMode="outlined"
                            // disabled={isDisabled}
                            fullWidth
                            size="small"
                            label="First Half/Second Half"
                            required={formData.presentValue === 0.5}
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={9}>
                      <DmTextfield
                        {...registerTextField(8)}
                        name="remarks"
                        disabled={isDisabled}
                        value={formData.remarks}
                        onChange={handleChange}
                        error={!!formErrors.remarks}
                        inputProps={{ maxLength: 100 }}
                        // helperText={formErrors.remarks}
                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="Purpose of Leave"
                        placeholder="Enter the purpose of Leave..."
                        required
                      />
                    </Grid>
                  </Grid>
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

                <Typography variant="body2">
                  <Box
                    component="span"
                    sx={{ fontWeight: 500, color: 'text.secondary' }}
                  >
                    Status:
                  </Box>{' '}
                  <Box component="span" sx={{ color: 'text.primary' }}>
                    {formData?.statusCode === '0'
                      ? 'Requested'
                      : formData?.statusCode === '1'
                      ? 'Rejected'
                      : formData?.statusCode === '2'
                      ? 'Approved'
                      : ''}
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
      <DmSearchModal
        modalTitle={'Leave Entry'}
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn={'employeename'}
        sortfield={'employeename'}
        headerName={'Name'}
        selectLinkedUserClick={handleSelectedOrders}
        isMobile={isMobile}
        isSelect={false}
        fetchRows={fetchRows}
        getRowId={(row) => row.docid}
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
    </ThemeProvider>
  );
};

export default LeaveEntry;
