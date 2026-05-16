import React, { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Container,
  CssBaseline,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  TextField,
  ThemeProvider,
  Typography,
  useMediaQuery,
} from '@mui/material';
import {
  DmCard,
  DmTextfield,
  DmAutocomplete,
  showToast,
  DmSearchModal,
  DmConfirmationModal,
  encryptData,
  decryptData,
  // useAuthContext,
  useUtilityContext,
  getUnixTimestamp,
  DmTopBar,
  ModifyReason,
  useDmContext,
} from '@dataman-erp/shared';
import { useAuthContext, findMenuItem } from '@dataman-erp/shared-ts';
// import DocumentUploadModal from './DocumentUploadModal';
import { MODES } from '../../../components/ENUMS/index';
import {
  getAllShiftMaster,
  deleteShiftMaster,
  saveShiftMaster,
  getShiftMaster,
  getModifyHistoryApi,
  getModifyReasonsApi,
} from '../../../services/ShiftMasterApis';
import CryptoJS from 'crypto-js';
import { theme } from '../EmployeeMaster/utils';
import { useLocation } from 'react-router-dom';
import { useShiftMasterContext } from '@dataman-erp/contexts';

const ShiftMaster = () => {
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

  const { formData, setFormData } = useShiftMasterContext();
  console.log('FD', formData);
  const [openCancelModel, setOpenCancelModal] = useState(false);
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };
  const [actionType, setActionType] = useState(null);
  const [content, setContent] = useState('');
  const isMobile = useMediaQuery('(max-width:600px)');

  const [formErrors, setFormErrors] = useState({});
  const timeToMinutes = (time) => {
    if (!time) return 0;
    const [h, m] = time.split(':').map(Number);
    return h * 60 + m;
  };

  const normalizeTime = (time, base) => {
    let t = timeToMinutes(time);
    if (t < base) t += 24 * 60;
    return t;
  };

  const validateForm = (data) => {
    const errors = {};
    if (!data.name) errors.name = 'Shift Name is required';
    if (!data.manualCode) errors.manualCode = 'Manual Code is required';
    if (!data.firstHalfStartTime)
      errors.firstHalfStartTime = '1st Half ST is required';
    if (!data.firstHalfEndTime)
      errors.firstHalfEndTime = '1st Half ET is required';
    if (!data.secondHalfStartTime)
      errors.secondHalfStartTime = '2nd Half ST is required';
    if (!data.secondHalfEndTime)
      errors.secondHalfEndTime = '2nd Half ET is required';
    if (!data.isActive) errors.isActive = 'Active is required';

    if (Object.keys(errors).length) return errors;

    const fhStart = timeToMinutes(data.firstHalfStartTime);
    const fhEnd = normalizeTime(data.firstHalfEndTime, fhStart);
    const shStart = normalizeTime(data.secondHalfStartTime, fhEnd);
    const shEnd = normalizeTime(data.secondHalfEndTime, shStart);

    if (fhEnd <= fhStart) {
      errors.firstHalfEndTime = 'First Half end must be after start';
    }

    if (shStart < fhEnd) {
      errors.secondHalfStartTime =
        'Second Half must start after First Half end';
    }

    if (shEnd <= shStart) {
      errors.secondHalfEndTime = 'Second Half end must be after start';
    }

    return errors;
  };

  // const validateForm = (data) => {
  //   const errors = {};

  //   if (!data.name) errors.name = 'Shift Name is required.';
  //   if (!data.manualCode) errors.manualCode = 'Manual Code is required.';
  //   if (!data.firstHalfStartTime)
  //     errors.firstHalfStartTime = '1st Half ST is required.';
  //   if (!data.firstHalfEndTime)
  //     errors.firstHalfEndTime = '1st Half ET is required.';

  //   if (
  //     data.firstHalfStartTime &&
  //     data.firstHalfEndTime &&
  //     data.firstHalfEndTime <= data.firstHalfStartTime
  //   ) {
  //     errors.firstHalfEndTime = 'End time must be after start time';
  //   }
  //   if (!data.secondHalfStartTime)
  //     errors.secondHalfStartTime = '2nd Half ST is required.';
  //   if (!data.secondHalfEndTime)
  //     errors.secondHalfEndTime = '2nd Half ET is required.';

  //   if (
  //     data.secondHalfStartTime &&
  //     data.secondHalfEndTime &&
  //     data.secondHalfEndTime <= data.secondHalfStartTime
  //   ) {
  //     errors.secondHalfEndTime = 'End time must be after start time';
  //   }

  //   if (
  //     data.firstHalfEndTime &&
  //     data.secondHalfStartTime &&
  //     data.secondHalfStartTime < data.firstHalfEndTime
  //   ) {
  //     errors.secondHalfStartTime =
  //       'Second Half must start after First Half end';
  //   }
  //   if (!data.isActive) errors.isActive = 'Active is required.';

  //   return errors;
  // };
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState('');
  console.log('selectedRRRRR', selectedRow);
  const handleSelectedOrders = (selectedRows) => {
    console.log('Selected Data Received:', selectedRows);
    setSelectedRow(selectedRows?.code);
  };
  const getdata = async (selectedRow) => {
    try {
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getShiftMaster(selectedRow, config);
      console.log('RD', response?.data?.data);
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
        name: response?.data?.data?.name || '',
        manualCode: response?.data?.data?.manualCode || '',
        firstHalfStartTime:
          response?.data?.data?.fromTime.replace('.', ':') || '',
        firstHalfEndTime:
          response?.data?.data?.firstHalfEndTime.replace('.', ':') || '',
        secondHalfStartTime:
          response?.data?.data?.secondHalfStartTime.replace('.', ':') || '',
        secondHalfEndTime: response?.data?.data?.toTime.replace('.', ':') || '',
        isActive: response?.data?.data?.isActive || '1',
        preparedInfo: response?.data?.data?.preparedInfo || null,
        modifiedInfo: response?.data?.data?.modifiedInfo || null,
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
      const response = await getAllShiftMaster(payload, config);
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
      showToast('error', 'Internal Server error');
      throw error;
    }
  };
  const searchColumns = [
    { field: 'name', headerName: 'Shift Name', flex: 2 },
    { field: 'manualCode', headerName: 'Manual Code', flex: 1 },
    { field: 'fromTime', headerName: '1st Half ST', flex: 1 },
    { field: 'firstHalfEndTime', headerName: '1st Half ET', flex: 1 },
    { field: 'secondHalfStartTime', headerName: '2nd Half ST', flex: 1 },
    { field: 'toTime', headerName: '2nd half ET', flex: 1 },
    { field: 'isActiveText', headerName: 'Active', flex: 1 },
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
          code: null,
          name: formData?.name || '',
          manualCode: formData?.manualCode || '',
          fromTime: formData?.firstHalfStartTime.replace(':', '.'),
          firstHalfEndTime: formData?.firstHalfEndTime.replace(':', '.'),
          secondHalfStartTime: formData?.secondHalfStartTime.replace(':', '.'),
          toTime: formData?.secondHalfEndTime.replace(':', '.'),
          isActive: formData?.isActive,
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
        console.log('Payload', payload);

        const config = {
          headers: {
            // authKey: authData?.loginResponse?.authKey,
            Authorization: token,
          },
        };
        const res = await saveShiftMaster(payload, config);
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
      const res = await deleteShiftMaster(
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
        code: selectedRow,
        name: formData?.name || '',
        manualCode: formData?.manualCode || '',
        fromTime: formData?.firstHalfStartTime.replace(':', '.'),
        firstHalfEndTime: formData?.firstHalfEndTime.replace(':', '.'),
        secondHalfStartTime: formData?.secondHalfStartTime.replace(':', '.'),
        toTime: formData?.secondHalfEndTime.replace(':', '.'),
        isActive: formData?.isActive,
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
      const res = await saveShiftMaster(payload, config);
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
    console.log('Data Saved...!');
    setFormData({
      name: '',
      manualCode: '',
      firstHalfStartTime: '',
      firstHalfEndTime: '',
      secondHalfStartTime: '',
      secondHalfEndTime: '',
      isActive: '1',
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
  const handleAutoChange = (name, value) => {
    setFormData({ ...formData, [name]: value?.value || '' });
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };
  const activeOptions = [
    { label: 'Yes', value: '1' },
    { label: 'No', value: '0' },
  ];
  const [mode, setMode] = useState(MODES.BROWSE);
  const hasData = !!selectedRow;
  const isDisabled = mode === MODES.BROWSE;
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
          title="Shift Master"
          mode={mode}
          onAction={handleAction}
          onSearchClick={handleSearchClick}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={topBarPermission}
        />
        <Container maxWidth="md" sx={{ mt: 2, pb: 2 }}>
          <Paper elevation={4} sx={{ borderRadius: 2 }}>
            <Box
              sx={{
                p: { xs: 1.5, sm: 2 },
                bgcolor: 'white',
                borderRadius: '50%',
              }}
            >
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
                <Typography
                  variant="subtitle1"
                  sx={{
                    fontWeight: 600,
                    mb: 2,
                    color: '#0B3C5D',
                  }}
                >
                  Shift Details
                </Typography>

                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.name}
                      // helperText={formErrors.name}
                      inputProps={{ maxLength: 35 }}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="Shift Name"
                      placeholder="Enter Shift Name.."
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="manualCode"
                      value={formData.manualCode}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.manualCode}
                      // helperText={formErrors.manualCode}
                      inputProps={{ maxLength: 10 }}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="Manual Code"
                      placeholder="Enter Manual Code.."
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <DmTextfield
                      name="firstHalfStartTime"
                      type="time"
                      value={formData.firstHalfStartTime}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.firstHalfStartTime}
                      // helperText={formErrors.firstHalfStartTime}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="First Half Start Time"
                      required
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <DmTextfield
                      name="firstHalfEndTime"
                      type="time"
                      value={formData.firstHalfEndTime}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.firstHalfEndTime}
                      // helperText={formErrors.firstHalfEndTime}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="First Half End Time"
                      required
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <DmTextfield
                      name="secondHalfStartTime"
                      type="time"
                      value={formData.secondHalfStartTime}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.secondHalfStartTime}
                      // helperText={formErrors.secondHalfStartTime}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="Second Half Start Time"
                      required
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <DmTextfield
                      name="secondHalfEndTime"
                      type="time"
                      value={formData.secondHalfEndTime}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.secondHalfEndTime}
                      // helperText={formErrors.secondHalfEndTime}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="Second Half End Time"
                      required
                      InputLabelProps={{
                        shrink: true,
                      }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={3}>
                    <DmAutocomplete
                      options={activeOptions}
                      value={
                        activeOptions.find(
                          (opt) =>
                            String(opt.value) === String(formData.isActive)
                        ) || null
                      }
                      onChange={(event, value) =>
                        handleAutoChange('isActive', value)
                      }
                      fullWidth
                      disabled={isDisabled}
                      getOptionLabel={(option) => option?.label || ''}
                      isOptionEqualToValue={(option, value) =>
                        option.value === value.value
                      }
                      renderInput={(params) => (
                        <DmTextfield
                          {...params}
                          error={!!formErrors.isActive}
                          // helperText={formErrors.isActive}
                          variantMode="outlined"
                          fullWidth
                          size="small"
                          label="Active"
                          required
                        />
                      )}
                    />
                  </Grid>
                </Grid>
              </Paper>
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
        modalTitle={'Shift Master'}
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn={'name'}
        sortfield={'name'}
        headerName={'Shift Name'}
        selectLinkedUserClick={handleSelectedOrders}
        isMobile={isMobile}
        isSelect={false}
        fetchRows={fetchRows}
        getRowId={(row) => row.code}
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

export default ShiftMaster;
