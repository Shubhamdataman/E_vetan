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
  DmMultiHelp,
  useMasterAutocomplete,
  DmPagingHelp,
  ModifyReason,
  useDmContext,
} from '@dataman-erp/shared';
import { useAuthContext, findMenuItem } from '@dataman-erp/shared-ts';
// import { useMasterAutocomplete } from './useMasterAutocomplete';
import { MODES } from '../../../components/ENUMS/index';
import { theme } from '../EmployeeMaster/utils';

import CryptoJS from 'crypto-js';

import {
  getCountryApi,
  getDistrictsApi,
  getStatesApi,
  getAllCityMaster,
  saveCityMaster,
  getSingleCity,
  deleteCityMaster,
  getModifyReasonsApi,
  getModifyHistoryApi,
} from '../../../services/CityMasterApis';
import SectionHeader from '../LeaveEntry/SectionHeader';
import { useLocation } from 'react-router-dom';
import { useCityMasterContext } from '@dataman-erp/contexts';
// import MasterAutocomplete from './MasterAutoComplete';

const CityMaster = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;

  const [content, setContent] = useState('');
  const { token, authData, setAuthData } = useAuthContext();
  const userName = authData?.pcsData?.userName;
  // console.log('un', userName);

  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;

  const { formData, setFormData } = useCityMasterContext();

  console.log('Form-----GGGG', formData);

  const isMobile = useMediaQuery('(max-width:600px)');

  const [formErrors, setFormErrors] = useState({});
  const validateForm = (data) => {
    const errors = {};

    if (!data.cityName) errors.cityName = 'City Name is required.';
    if (!data.stdCode) errors.stdCode = 'STD Code is required.';
    // if (!data.district) errors.district = 'District is required.';
    if (!data.state) errors.state = 'State is required.';
    if (!data.country) errors.country = 'Country is required.';

    return errors;
  };
  const [historyRows, setHistoryRows] = useState([]);
  const [modifyOptions, setModifyOptions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [openCancelModel, setOpenCancelModal] = useState(false);
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };
  const [actionType, setActionType] = useState(null);
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState('');
  const [countryOptions, setCountryOptions] = useState([]);
  const [mode, setMode] = useState(MODES.BROWSE);
  const isDisabled = mode === MODES.BROWSE;
  const hasData = !!selectedRow;
  const handleSelectedOrders = (selectedRows) => {
    console.log('Selected Data Received:', selectedRows);
    setSelectedRow(selectedRows?.citycode);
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
          cityName: formData?.cityName,
          districtCode: formData.district?.code,
          stateCode: formData.state?.code,
          countryCode: formData.country?.code,
          stdCode: formData?.stdCode,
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
        const encryptedData = encryptData(payload, secretKey);
        const sendData = { data: encryptedData };
        const config = {
          headers: {
            // authKey: authData?.loginResponse?.authKey,
            Authorization: token,
          },
        };
        const res = await saveCityMaster(sendData, config);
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
      const res = await deleteCityMaster(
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
        cityName: formData?.cityName,
        districtCode: formData.district?.code,
        stateCode: formData.state?.code,
        countryCode: formData.country?.code,
        stdCode: formData?.stdCode,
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
      const encryptedData = encryptData(payload, secretKey);
      const sendData = { data: encryptedData };
      const res = await saveCityMaster(sendData, config);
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
  const getdata = async (selectedRow) => {
    try {
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getSingleCity(selectedRow, config);

      const decryptedData = decryptData(response?.data?.data, secretKey);
      console.log('getsingle', decryptedData);

      setFormData({
        cityName: decryptedData?.cityName || '',
        stdCode: decryptedData?.stdCode || '',
        district:
          decryptedData?.districtCode && decryptedData?.districtName
            ? {
                code: decryptedData?.districtCode || '',
                name: decryptedData?.districtName,
              }
            : '',
        state:
          decryptedData?.stateCode && decryptedData?.stateName
            ? {
                code: decryptedData?.stateCode || '',
                name: decryptedData?.stateName,
              }
            : '',

        country: {
          name: decryptedData?.countryName || '',
          code: decryptedData?.countryCode || '',
        },
        preparedInfo: decryptedData?.preparedInfo,
        modifiedInfo: decryptedData?.modifiedInfo,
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
      const encryptedData = encryptData(payload, secretKey);
      const sendData = { data: encryptedData };
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getAllCityMaster(sendData, config);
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
    { field: 'cityname', headerName: 'City Name', flex: 1 },
    { field: 'districtname', headerName: 'District Name', flex: 1 },
    { field: 'statename', headerName: 'State Name', flex: 1 },
    { field: 'countryname', headerName: 'Country', flex: 1 },
  ];

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const handleSearchClick = () => {
    setIsSearchModalOpen(true);
  };

  const getDistrict = async (payload) => {
    try {
      const encryptedPayload = { data: encryptData(payload, secretKey) };
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };

      const response = await getDistrictsApi(encryptedPayload, config);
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
      const decryptedData = decryptData(response.data.data, secretKey);

      return {
        data: decryptedData,
        totalCount: response?.data?.totalCount,
      };
      // return response?.data;
    } catch (error) {
      console.error('Error fetching city:', error);
    }
  };
  const getState = async (payload) => {
    try {
      console.log('statePayload', payload);
      const encryptedPayload = { data: encryptData(payload, secretKey) };
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getStatesApi(encryptedPayload, config);
      console.log('dis', response);

      const decryptedData = decryptData(response.data.data, secretKey);
      return {
        data: decryptedData,
        totalCount: response?.data?.totalCount,
      };
      //       {
      //     data: decryptedData

      //     page: 0,
      //     size: 10,
      //     totalCount: 12,
      //     bop: true,
      //     "eop: false
      // }
      // console.log('DD', decryptedData);

      // return decryptedData;

      // return response?.data;
    } catch (error) {
      console.error('Error fetching city:', error);
    }
  };
  const getCountry = async () => {
    const config = {
      headers: {
        // authKey: authData?.loginResponse?.authKey,
        Authorization: token,
      },
    };
    const response = await getCountryApi(config);
    setCountryOptions(response?.data?.data);
  };
  useEffect(() => {
    if (isDisabled) {
      getCountry();
    }
  }, [isDisabled]);
  const config = {
    headers: {
      Authorization: token,
    },
  };

  const districtHook = useMasterAutocomplete(
    getDistrict,
    'name',
    config,
    isDisabled
  );
  const stateHook = useMasterAutocomplete(getState, 'name', config, isDisabled);
  console.log('satehook', stateHook);
  const handleReset = () => {
    setFormData({
      cityName: '',
      district: '',
      state: '',
      country: '',
      stdCode: '',
      preparedInfo: null,
      modifiedInfo: null,
    });
    setFormErrors({});
    setSelectedRow('');
  };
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
        default:
          break;
      }
    },
    [formData]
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
      setModifyOptions(decryptedData?.data || []);
    } catch {
      setModifyOptions([]);
    }
  };
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1, backgroundColor: '#ECF0F1', minHeight: '100vh' }}>
        <DmTopBar
          title="City Master"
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
                <SectionHeader title="City Details" />
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="cityName"
                      value={formData.cityName}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.cityName}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="City Name"
                      required
                      inputProps={{ maxLength: 35 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="stdCode"
                      value={formData.stdCode}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.stdCode}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="STD Code"
                      required
                      inputProps={{ maxLength: 15 }}
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmPagingHelp
                      hook={districtHook}
                      value={formData.district}
                      onChange={(e, v) =>
                        setFormData((prev) => ({
                          ...prev,
                          district: v || null, // full object
                        }))
                      }
                      // error={!!formErrors.district}
                      labelField="name"
                      placeholder="Search District"
                      label="District"
                      disabled={isDisabled}
                      // required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmPagingHelp
                      hook={stateHook}
                      value={formData.state}
                      onChange={(e, v) =>
                        setFormData((prev) => ({
                          ...prev,
                          state: v || null, // full object
                        }))
                      }
                      error={!!formErrors.state}
                      labelField="name"
                      placeholder="Search State"
                      label="State"
                      disabled={isDisabled}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmAutocomplete
                      options={countryOptions || []}
                      getOptionLabel={(option) => option.name}
                      // onOpen={getCountry}
                      value={
                        (countryOptions || []).find(
                          (item) =>
                            String(item?.code) ===
                            String(formData?.country?.code)
                        ) || null
                      }
                      onChange={(event, newValue) => {
                        setFormData((prev) => ({
                          ...prev,
                          country: newValue,
                        }));
                      }}
                      disabled={isDisabled}
                      fullWidth
                      // disabled={!isEditable}
                      renderInput={(params) => (
                        <DmTextfield
                          {...params}
                          error={!!formErrors.country}
                          // helperText={formErrors.countryCode}
                          required
                          label="Country"
                          disabled={isDisabled}
                          sx={{
                            // bgcolor: '#fff',
                            borderRadius: '10px',
                          }}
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
        modalTitle={'City Master'}
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn={'cityName'}
        sortfield={'cityName'}
        headerName={'City Name'}
        selectLinkedUserClick={handleSelectedOrders}
        isMobile={isMobile}
        isSelect={false}
        fetchRows={fetchRows}
        getRowId={(row) => row.citycode}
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

export default CityMaster;
