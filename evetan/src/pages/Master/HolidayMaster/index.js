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
  getUnixTimestamp,
  DmTopBar,
  convertDateToUnixTimestamp,
  ModifyReason,
  useDmContext,
  DmSite,
} from '@dataman-erp/shared';
import { useAuthContext, findMenuItem } from '@dataman-erp/shared-ts';
import { MODES } from '../../../components/ENUMS/index';
import CryptoJS from 'crypto-js';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';
import { theme } from '../EmployeeMaster/utils';
import {
  deleteHolidayMaster,
  getAllHoliday,
  getSingleHoliday,
  saveHolidayMaster,
  getModifyReasonsApi,
  getModifyHistoryApi,
} from '../../../services/HolidayMasterApis';
import {
  getAllSites,
  getSelectedSite,
  saveSiteApi,
} from '../../../services/HolidayMasterApis';
import SectionHeader from '../LeaveEntry/SectionHeader';
import { useLocation } from 'react-router-dom';
import { useHolidayMasterContext } from '@dataman-erp/contexts';

const HolidayMaster = () => {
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

  const { formData, setFormData } = useHolidayMasterContext();
  const [openCancelModel, setOpenCancelModal] = useState(false);
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };
  const [actionType, setActionType] = useState(null);
  console.log('fdddd', formData);
  const [content, setContent] = useState('');
  const isMobile = useMediaQuery('(max-width:600px)');

  const [formErrors, setFormErrors] = useState({});
  const validateForm = (data) => {
    const errors = {};
    if (!data.displayName) errors.displayName = 'Display is required.';
    if (!data.holidayDate) errors.holidayDate = 'Date is required.';
    if (!data.name) errors.name = ' Name is required.';
    if (!data.active) errors.active = 'Active is required.';

    return errors;
  };
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState('');
  console.log('selectedRRRRR', selectedRow);
  const handleSelectedOrders = (selectedRows) => {
    console.log('Selected Data Received:', selectedRows);
    setSelectedRow(selectedRows.code);
  };
  const handleModifySubmit = async ({ data }) => {
    const config = { headers: { Authorization: token } };
    if (actionType === 'DELETE') {
      const res = await deleteHolidayMaster(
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
        name: formData?.name,
        displayName: formData?.displayName,
        holidayDate: convertDateToUnixTimestamp(formData?.holidayDate),
        isActive: formData?.active,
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
      const encryptedData = encryptData(payload, secretKey);
      const sendData = { data: encryptedData };
      const res = await saveHolidayMaster(sendData, config);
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
          name: formData?.name,
          displayName: formData?.displayName,
          holidayDate: convertDateToUnixTimestamp(formData?.holidayDate),
          isActive: formData?.active,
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
        const encryptedData = encryptData(payload, secretKey);
        console.log('ED->', encryptedData);
        const sendData = { data: encryptedData };
        const config = {
          headers: {
            Authorization: token,
          },
        };
        const res = await saveHolidayMaster(sendData, config);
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
  const getdata = async (selectedRow) => {
    try {
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getSingleHoliday(selectedRow, config);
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
      const decryptedData = decryptData(response?.data?.data, secretKey);
      console.log('getsingle', decryptedData);

      setFormData({
        name: decryptedData?.name || '',
        displayName: decryptedData?.displayName || '',
        holidayDate: decryptedData?.holidayDate || '',
        active: decryptedData?.isActive || '',
        preparedInfo: decryptedData?.preparedInfo || null,
        modifiedInfo: decryptedData?.modifiedInfo || null,
      });
    } catch (error) {
      console.log(error);
      showToast('error', 'Failed to fetch data');
    }
  };
  useEffect(() => {
    if (selectedRow) {
      getdata(selectedRow);
      getSites();
    }
  }, [selectedRow]);
  const fetchRows = async (payload) => {
    try {
      console.log('allpayload', payload);
      const encryptedData = encryptData(payload, secretKey);
      const sendData = { data: encryptedData };
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getAllHoliday(sendData, config);
      console.log('respponse', response);

      const decryptedData = decryptData(response?.data?.data, secretKey);
      console.log('DDTGM', decryptedData);
      return {
        data: decryptedData,
        totalCount: response?.data?.totalCount,
      };
      // return response?.data;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };
  const searchColumns = [
    // { field: 'code', headerName: 'Code', flex: 1 },
    { field: 'name', headerName: 'Name', flex: 2 },
    { field: 'displayname', headerName: 'Display Name', flex: 1 },
    { field: 'holidaydate', headerName: 'Holiday Date', flex: 1 },
    {
      field: 'isactive',
      headerName: 'Active',
      flex: 1,
      renderCell: (params) => {
        const option = activeOptions.find(
          (opt) => opt.value === String(params.value)
        );
        return option ? option.label : '';
      },
    },
  ];
  const activeOptions = [
    { label: 'Yes', value: '1' },
    { label: 'No', value: '0' },
  ];
  const generateHolidayName = (displayName, holidayDate) => {
    if (!displayName || !holidayDate) return '';
    return `${displayName} - ${dayjs(holidayDate).format('DD-MMM-YYYY')}`;
  };
  const handleChange = (e) => {
    const { name, value } = e.target;

    setFormData((prev) => {
      const updatedData = {
        ...prev,
        [name]: value,
      };

      // 👇 auto generate holiday name
      updatedData.name = generateHolidayName(
        updatedData.displayName,
        updatedData.holidayDate
      );

      return updatedData;
    });

    setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };
  const handleAutoChange = (name, value) => {
    setFormData({ ...formData, [name]: value?.value || '' });
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };
  const handleHolidayDateChange = (newValue) => {
    setFormData((prev) => {
      const holidayDate = newValue ? newValue.format('YYYY-MM-DD') : null;

      return {
        ...prev,
        holidayDate,
        name: generateHolidayName(prev.displayName, holidayDate),
      };
    });

    setFormErrors((prev) => ({ ...prev, holidayDate: '' }));
  };
  const handleReset = () => {
    setFormData({
      name: '',
      displayName: '',
      holidayDate: '',
      active: '1',
      preparedInfo: null,
      modifiedInfo: null,
    });
    setFormErrors({});
    setSelectedRow('');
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
        case 'Print':
          console.log(`Printing Employee: ${formData.employeeId}`);
          break;
        case 'Save': {
          const errors = validateForm(formData);
          setFormErrors(errors);

          if (Object.keys(errors).length > 0) {
            // console.log('Please fill all required fields');
            // showToast('info', 'Please fill all required fields');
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
        case 'ManageSite':
          setManageSiteModalOpen(true);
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

      const decryptedData = decryptData(res?.data?.data, secretKey);

      const mappedData =
        decryptedData?.map((item, index) => ({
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
      const decryptedData = decryptData(res?.data?.data, secretKey);
      setModifyOptions(decryptedData || []);
    } catch {
      setModifyOptions([]);
    }
  };
  const [manageSiteModalOpen, setManageSiteModalOpen] = useState(false);
  const manageSiteColumns = [
    { field: 'name', headerName: 'Site Name', flex: 1 },
  ];
  const config = {
    headers: {
      Authorization: token,
    },
  };
  const getRows = async (payload) => {
    try {
      console.log('allpayload', payload);
      const encryptedData = encryptData(payload, secretKey);
      const sendData = { data: encryptedData };
      const config = {
        headers: {
          Authorization: token,
        },
      };
      const response = await getAllSites(sendData, config);
      console.log('respponse', response);
      const decryptedData = decryptData(response?.data?.data, secretKey);
      console.log('roeeee--', decryptedData);
      return {
        data: decryptedData,
        totalCount: response?.data?.totalCount,
      };
    } catch (error) {
      console.error(error);
      throw error;
    }
  };
  const handleSaveSites = async (selected) => {
    console.log('selected123>>>>>>>>', selected, selectedRow);
    const payload = selected;
    try {
      const res = await saveSiteApi(selectedRow, payload, config);
      console.log('API SUCCESS', res);
    } catch (err) {
      console.error('API ERROR', err);
    }
  };
  const [selectedSite, setSelectedSite] = useState([]);
  console.log('Sts', selectedSite);
  const getSites = async () => {
    const payload = {
      sort: [
        {
          field: 'name',
          order: 'asc',
        },
      ],
      filters: [
        {
          field: 'name',
          value: '',
          operator: 'BEGINSWITH',
          dataType: 'string',
        },
      ],
      page: '0',
      size: '10',
    };
    const encryptedData = encryptData(payload, secretKey);
    const sendData = { data: encryptedData };
    try {
      const res = await getSelectedSite(selectedRow, sendData, config);
      const decryptedData = decryptData(res?.data?.data, secretKey);
      setSelectedSite(decryptedData);
      console.log('sskkk', decryptedData);
    } catch (err) {
      console.error('API ERROR', err);
    }
  };
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1, backgroundColor: '#ECF0F1', minHeight: '100vh' }}>
        <DmTopBar
          title="Holiday Master"
          mode={mode}
          onAction={handleAction}
          onSearchClick={handleSearchClick}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={topBarPermission}
        />
        <Container maxWidth="md" sx={{ mt: 2, pb: 2 }}>
          <Paper elevation={4} sx={{ borderRadius: 2, overflow: 'hidden' }}>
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
                    // mb: 3,
                    borderRadius: 2,
                    // border: '1px solid #d0d7de',
                    backgroundColor: '#f9fbfc',
                    border: '1px solid #b0bec5',
                    elevation: 3,
                  }}
                >
                  <SectionHeader title="Holiday Details" />
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6} md={6}>
                      <DmTextfield
                        required
                        name="name"
                        value={formData.name}
                        //   onChange={handleChange}
                        disabled={true}
                        error={!!formErrors.name}
                        // helperText={formErrors.name}
                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="Name"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6}>
                      <DmTextfield
                        required
                        name="displayName"
                        value={formData.displayName}
                        onChange={handleChange}
                        disabled={isDisabled}
                        error={!!formErrors.displayName}
                        // helperText={formErrors.displayName}
                        inputProps={{ maxLength: 35 }}
                        variantMode="outlined"
                        fullWidth
                        size="small"
                        label="Display Name"
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6}>
                      <DatePicker
                        label="Date"
                        value={
                          formData.holidayDate
                            ? dayjs(formData.holidayDate)
                            : null
                        }
                        disabled={isDisabled}
                        onChange={handleHolidayDateChange}
                        format="DD-MMM-YYYY"
                        slotProps={{
                          textField: {
                            // ...registerTextField(26),
                            size: 'small',
                            fullWidth: true,
                            variant: 'outlined',
                            error: !!formErrors.holidayDate,
                          },
                        }}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} md={6}>
                      <DmAutocomplete
                        options={activeOptions}
                        value={
                          activeOptions.find(
                            (opt) =>
                              String(opt.value) === String(formData.active)
                          ) || null
                        }
                        onChange={(event, value) =>
                          handleAutoChange('active', value)
                        }
                        fullWidth
                        //   disabled={!isEditable}
                        getOptionLabel={(option) => option?.label || ''}
                        isOptionEqualToValue={(option, value) =>
                          option.value === value.value
                        }
                        disabled={isDisabled}
                        renderInput={(params) => (
                          <DmTextfield
                            {...params}
                            error={!!formErrors.active}
                            // helperText={formErrors.active}
                            disabled={isDisabled}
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
        modalTitle={'Holiday Master'}
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn={'name'}
        sortfield={'name'}
        headerName={'Name'}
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
      <DmSite
        isSearchModalOpen={manageSiteModalOpen}
        setIsSearchModalOpen={setManageSiteModalOpen}
        searchColumns={manageSiteColumns}
        modalTitle={'Sites'}
        isSelect={true}
        selectLinkedUserClick={handleSaveSites}
        isMobile={isMobile}
        sortfield={'name'}
        fetchRows={getRows}
        getRowId={(row) => row.code}
        config={config}
        queryParams={{ code: selectedRow }}
        code={'code'}
        selectedSite={selectedSite}
      />
    </ThemeProvider>
  );
};

export default HolidayMaster;
