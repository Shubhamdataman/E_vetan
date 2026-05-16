import React, { useCallback, useEffect, useState } from 'react';
import {
  Box,
  CardActions,
  CardContent,
  Container,
  CssBaseline,
  FormControl,
  FormLabel,
  Grid,
  Paper,
  TextField,
  ThemeProvider,
  Typography,
  useMediaQuery,
} from '@mui/material';
import {
  DmCard,
  DmTextfield,
  DmTopControl,
  DmUserControl,
  DmAutocomplete,
  showToast,
  DmSearchModal,
  DmConfirmationModal,
  encryptData,
  decryptData,
  // useAuthContext,
  useUtilityContext,
  // getUnixTimestamp,
  DmTopBar,
  DmPagingHelp,
  useMasterAutocomplete,
  convertDateToUnixTimestamp,
  DmSite,
  ModifyReason,
  useDmContext,
} from '@dataman-erp/shared';
import { getUnixTimestamp } from '@dataman-erp/shared-ts';
import { useAuthContext, findMenuItem } from '@dataman-erp/shared-ts';
import { MODES } from '../../../components/ENUMS/index';
import CryptoJS from 'crypto-js';

import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { theme } from '../EmployeeMaster/utils';
import {
  getAllTourEntry,
  getCityApi,
  getEmployeesApi,
  saveTourEntry,
  getSingleTour,
  deleteTourEntry,
  getModifyHistoryApi,
  getModifyReasonsApi,
} from '../../../services/TourEntryApis';
import SectionHeader from '../LeaveEntry/SectionHeader';
import { useLocation } from 'react-router-dom';
import { useTourEntryContext } from '@dataman-erp/contexts';

const TourEntry = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;

  const { token, authData, setAuthData } = useAuthContext();
  const userName = authData?.pcsData?.userName;
  console.log('un', userName);

  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;

  const { formData, setFormData } = useTourEntryContext();
  console.log('formData', formData);
  const [openCancelModel, setOpenCancelModal] = useState(false);
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };
  const [actionType, setActionType] = useState(null);
  const [content, setContent] = useState('');
  const isMobile = useMediaQuery('(max-width:600px)');
  const [formErrors, setFormErrors] = useState({});
  const validateForm = (data) => {
    const errors = {};
    if (!data.employeeName) errors.employeeName = ' Name is required.';
    if (!data.fromDate) errors.fromDate = 'From Date is required.';
    if (!data.toDate) errors.toDate = 'To Date is required.';
    if (!data.placeToVisit) errors.placeToVisit = 'place To Visit is required.';
    if (!data.city) errors.city = 'City is required.';
    if (!data.purpose) errors.purpose = 'Purpose is required.';
    return errors;
  };
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState('');
  console.log('selectedRRRRR', selectedRow);
  const handleSelectedOrders = (selectedRows) => {
    console.log('Selected Data Received:', selectedRows);
    setSelectedRow(selectedRows.docid);
  };
  const getdata = async (selectedRow) => {
    try {
      const config = {
        headers: {
          Authorization: token,
        },
      };
      const response = await getSingleTour(selectedRow, config);
      console.log('RD', response?.data);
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
          subcode: response?.data?.employeeCode,
          name: response?.data?.employeeName,
          emtype: response?.data?.employeeType,
          departmentcode: response?.data?.departmentCode,
          departmentname: response?.data?.departmentName,
        },

        employeeType: response?.data?.employeeType,
        department: response?.data?.departmentName,
        placeToVisit: response?.data?.placeOfVisit,
        city: {
          citycode: response?.data?.cityCode,
          cityname: response?.data?.cityName,
        },
        fromDate: response?.data?.fromDate,
        toDate: response?.data?.toDate,
        noOfDays: response?.data?.noOfDays,
        purpose: response?.data?.purpose,
        preparedInfo: response?.data?.preparedInfo || null,
        modifiedInfo: response?.data?.modifiedInfo || null,
      });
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
      const response = await getAllTourEntry(payload, config);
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
    } catch (error) {
      console.error(error);
      showToast('error', 'Internal server error');
      throw error;
    }
  };

  const searchColumns = [
    { field: 'employeename', headerName: 'Employee Name', flex: 1 },
    { field: 'departmentname', headerName: 'Department', flex: 1 },
    { field: 'place', headerName: 'Place To Visit', flex: 1 },
    { field: 'cityname', headerName: 'City', flex: 1 },
    { field: 'fromdate', headerName: 'From Date', flex: 1 },
    { field: 'todate', headerName: 'To Date', flex: 1 },
    { field: 'totaldays', headerName: 'Days', flex: 1 },
    { field: 'remark', headerName: 'Remarks', flex: 1 },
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
          employeeName: formData?.employeeName?.name,
          employeeCode: formData?.employeeName?.subcode,
          departmentCode: formData?.employeeName?.departmentcode,
          cityCode: formData?.city?.citycode,
          placeOfVisit: formData?.placeToVisit,
          fromDate: convertDateToUnixTimestamp(formData?.fromDate),
          toDate: convertDateToUnixTimestamp(formData?.toDate),
          noOfDays: formData?.noOfDays,
          purpose: formData?.purpose,
          preparedInfo: null,
          modifiedInfo: null,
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
        const res = await saveTourEntry(payload, config);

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
      const res = await deleteTourEntry(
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
      const payload = {
        docId: selectedRow,
        v_Date: getUnixTimestamp(),
        employeeName: formData?.employeeName?.name,
        employeeCode: formData?.employeeName?.subcode,
        departmentCode: formData?.employeeName?.departmentcode,
        cityCode: formData?.city?.citycode,
        placeOfVisit: formData?.placeToVisit,
        fromDate: convertDateToUnixTimestamp(formData?.fromDate),
        toDate: convertDateToUnixTimestamp(formData?.toDate),
        noOfDays: formData?.noOfDays,
        purpose: formData?.purpose,
        preparedInfo: null,
        modifiedInfo: null,
        modifyReasonMdlDTO: {
          keyCode: data?.reason?.code,
          keyValue: data?.reason?.name,
          mode: 'UPDATE',
          remark: data?.remark || '',
          lstCancelReason: null,
        },
      };
      const res = await saveTourEntry(payload, config);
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
      employeeName: '',
      employeeType: '',
      department: '',
      placeToVisit: '',
      city: '',
      fromDate: '',
      toDate: '',
      noOfDays: '',
      purpose: '',
      preparedInfo: null,
      modifiedInfo: null,
    });
    setSelectedRow('');
    setFormErrors({});
  };
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const calculateDays = (from, to) => {
    if (from && to) {
      const days = dayjs(to).diff(dayjs(from), 'day') + 1;
      setFormData((prev) => ({ ...prev, noOfDays: days }));
    }
  };
  const handleFromDateChange = (newValue) => {
    const date = newValue.format('YYYY-MM-DD');
    setFormData((prev) => ({ ...prev, fromDate: date }));
    setFormErrors((prev) => ({
      ...prev,
      fromDate: '',
    }));
    calculateDays(date, formData.toDate);
  };

  const handleToDateChange = (newValue) => {
    const date = newValue.format('YYYY-MM-DD');
    setFormData((prev) => ({ ...prev, toDate: date }));
    setFormErrors((prev) => ({
      ...prev,
      toDate: '',
    }));
    calculateDays(formData.fromDate, date);
  };
  const [mode, setMode] = useState(MODES.BROWSE);
  const isDisabled = mode === MODES.BROWSE;
  const hasData = !!selectedRow;
  const [historyRows, setHistoryRows] = useState([]);
  const [modifyOptions, setModifyOptions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);

  const handleAction = useCallback(
    async (action) => {
      switch (action) {
        case 'Add':
          setMode(MODES.ADD);
          handleReset();
          break;
        case 'Edit':
          setMode(MODES.EDIT);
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
            const firstErrorMessage = Object.values(errors)[0];
            showToast('error', firstErrorMessage);
            return;
          }
          const fromDate = dayjs(formData.fromDate);
          const toDate = dayjs(formData.toDate);

          if (fromDate && toDate && toDate.isBefore(fromDate)) {
            showToast('error', 'To Date cannot be earlier than From Date');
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
      showToast('error', 'Failed to fetch employee');
    }
  };
  const getCity = async (payload) => {
    try {
      // const encryptedPayload = { data: encryptData(payload, secretKey) };
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };

      const response = await getCityApi(payload, config);
      console.log('dis->>>', response?.data);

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
      showToast('error', 'Failed to fetch cities');
    }
  };
  const config = {
    headers: {
      Authorization: token,
    },
  };
  const employeeHook = useMasterAutocomplete(
    getEmployee,
    'name',
    config,
    isDisabled
  );
  const cityHook = useMasterAutocomplete(
    getCity,
    'cityname',
    config,
    isDisabled
  );
  console.log('cityhook', cityHook);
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
          title="Tour Entry"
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
                    <Grid item xs={12} sm={6} md={4}>
                      <DmPagingHelp
                        hook={employeeHook}
                        value={formData.employeeName}
                        onChange={(e, v) => {
                          setFormData((prev) => ({
                            ...prev,
                            employeeName: v,
                            employeeType: v?.emtype || '',
                            department: v?.departmentname || '',
                          }));

                          // ✅ Error reset
                          setFormErrors((prev) => ({
                            ...prev,
                            employeeName: '',
                          }));
                        }}
                        labelField="name"
                        placeholder="Search Employee"
                        label="Employee Name"
                        disabled={isDisabled}
                        required
                        error={!!formErrors.employeeName}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <DmTextfield
                        name="employeeType"
                        value={formData.employeeType}
                        disabled={true}
                        // error={!!formErrors.employeeType}
                        //   helperText={formErrors.name}
                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="Employee Type"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <DmTextfield
                        name="department"
                        value={formData.department}
                        //   onChange={handleChange}
                        disabled={true}
                        //   error={!!formErrors.name}
                        //   helperText={formErrors.name}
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
                  <SectionHeader title="Tour Details" />

                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6} md={4}>
                      <DatePicker
                        label="From Date"
                        value={
                          formData.fromDate ? dayjs(formData.fromDate) : null
                        }
                        minDate={dayjs()}
                        disabled={isDisabled}
                        onChange={handleFromDateChange}
                        format="DD-MMM-YYYY"
                        slotProps={{
                          textField: {
                            // ...registerTextField(26),
                            size: 'small',
                            fullWidth: true,
                            variant: 'outlined',
                            error: !!formErrors.fromDate,
                          },
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <DatePicker
                        label="To Date"
                        value={formData.toDate ? dayjs(formData.toDate) : null}
                        disabled={isDisabled}
                        onChange={handleToDateChange}
                        minDate={dayjs()}
                        format="DD-MMM-YYYY"
                        slotProps={{
                          textField: {
                            // ...registerTextField(26),
                            size: 'small',
                            fullWidth: true,
                            variant: 'outlined',
                            error: !!formErrors.toDate,
                          },
                        }}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <DmTextfield
                        name="noOfDays"
                        value={formData.noOfDays}
                        //   onChange={handleChange}
                        disabled={true}
                        //   error={!!formErrors.name}
                        //   helperText={formErrors.name}
                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="No. of Days"
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <DmTextfield
                        name="placeToVisit"
                        value={formData.placeToVisit}
                        onChange={handleChange}
                        disabled={isDisabled}
                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="Place of Visit"
                        error={!!formErrors.placeToVisit}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <DmPagingHelp
                        hook={cityHook}
                        value={formData.city}
                        onChange={(e, v) => {
                          setFormData((prev) => ({
                            ...prev,
                            city: v,
                          }));
                          setFormErrors((prev) => ({
                            ...prev,
                            city: '',
                          }));
                        }}
                        labelField="cityname"
                        placeholder="Search City.."
                        label="City"
                        disabled={isDisabled}
                        error={!!formErrors.city}
                        required
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={4}>
                      <DmTextfield
                        name="purpose"
                        value={formData.purpose}
                        onChange={handleChange}
                        disabled={isDisabled}
                        error={!!formErrors.purpose}
                        // helperText={formErrors.purpose}
                        inputProps={{ maxLength: 100 }}
                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="Purpose"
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
        modalTitle={'Tour Entry'}
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn={'employeename'}
        sortfield={'employeename'}
        headerName={'Employee Name'}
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

export default TourEntry;
