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
  ModifyReason,
  useDmContext,
} from '@dataman-erp/shared';
//done
import { useAuthContext, findMenuItem } from '@dataman-erp/shared-ts';
import CryptoJS from 'crypto-js';
import { theme } from '../EmployeeMaster/utils';
import { MODES } from '../../../components/ENUMS/index';

import {
  getCurrencyCountryMaster,
  getAllCountryMaster,
  deleteCountryMaster,
  saveCountryMaster,
  getCountryMaster,
  getModifyHistoryApi,
  getModifyReasonsApi,
} from '../../../services/CountryMasterApis';
import SectionHeader from '../LeaveEntry/SectionHeader';
import { useLocation } from 'react-router-dom';
import { useCountryMasterContext } from '@dataman-erp/contexts';

const CountryMaster = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;

  const { token, authData, setAuthData } = useAuthContext();
  // const userName = authData?.pcsData?.userName;
  // console.log('un', userName);

  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;

  const { formData, setFormData } = useCountryMasterContext();

  console.log('country', formData);
  const [content, setContent] = useState('');
  const isMobile = useMediaQuery('(max-width:600px)');
  const [historyRows, setHistoryRows] = useState([]);
  const [modifyOptions, setModifyOptions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [openCancelModel, setOpenCancelModal] = useState(false);
  const [currencyOptions, setCurrencyOptions] = useState([]);
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };

  const [actionType, setActionType] = useState(null);
  const [formErrors, setFormErrors] = useState({});
  const validateForm = (data) => {
    const errors = {};

    if (!data.name) errors.name = 'Country Name is required.';
    if (!data.isdCode) errors.isdCode = 'ISD Code is required.';
    if (!data.gstCode) errors.gstCode = 'GST Code is required.';
    if (!data.currency) errors.currency = 'Currency is required.';

    return errors;
  };
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState('');
  const [mode, setMode] = useState(MODES.BROWSE);
  const isDisabled = mode === MODES.BROWSE;
  const hasData = !!selectedRow;

  const handleSelectedOrders = (selectedRows) => {
    console.log('Selected Data Received:', selectedRows);
    setSelectedRow(selectedRows.code);
  };
  const getdata = async (selectedRow) => {
    try {
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getCountryMaster(selectedRow, config);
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
        isdCode: response?.data?.data?.isdCode || '',
        gstCode: response?.data?.data?.gstCode || '',
        currency: {
          name: response?.data?.data?.currencyName || '',
          code: response?.data?.data?.currencyCode || '',
        },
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
      const config = {
        headers: {
          Authorization: token,
        },
      };
      const response = await getAllCountryMaster(payload, config);
      console.log('respponse', response);
      return response?.data;
    } catch (error) {
      showToast('error', error);
      throw error;
    }
  };

  const searchColumns = [
    { field: 'name', headerName: 'Country Name', flex: 2 },
    { field: 'iscode', headerName: 'ISD Code', flex: 1 },
    { field: 'gstcode', headerName: 'GST Code', flex: 1 },
    { field: 'currencyname', headerName: 'Currency Name', flex: 1 },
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
          name: formData?.name,
          isdCode: formData?.isdCode,
          gstCode: formData?.gstCode,
          currencyCode: formData?.currency?.code,
          currencyName: formData?.currency?.name,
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
        const res = await saveCountryMaster(payload, config);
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
      const res = await deleteCountryMaster(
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
      const res = await saveCountryMaster(
        {
          code: selectedRow,
          name: formData?.name,
          isdCode: formData?.isdCode,
          gstCode: formData?.gstCode,
          currencyCode: formData?.currency?.code,
          currencyName: formData?.currency?.name,
          preparedInfo: null,
          modifiedInfo: null,
          modifyReasonMdlDTO: {
            keyCode: data?.reason?.code,
            keyValue: data?.reason?.name,
            mode: 'UPDATE',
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
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };

  const getCurrencyData = async () => {
    const config = {
      headers: {
        // authKey: authData?.loginResponse?.authKey,
        Authorization: token,
      },
    };
    const response = await getCurrencyCountryMaster(config);
    setCurrencyOptions(response?.data?.data);
  };
  useEffect(() => {
    getCurrencyData();
  }, []);
  const handleReset = () => {
    setFormData({
      name: '',
      isdCode: '',
      gstCode: '',
      currency: null,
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
          title="Country Master"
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
                <SectionHeader title="Country Details" />
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      required
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.name}
                      inputProps={{ maxLength: 35 }}
                      // helperText={formErrors.name}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="Country Name"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      required
                      name="isdCode"
                      value={formData.isdCode}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.isdCode}
                      // helperText={formErrors.isdCode}
                      inputProps={{ maxLength: 15 }}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="ISD Code"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="gstCode"
                      value={formData.gstCode}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.gstCode}
                      // helperText={formErrors.gstCode}
                      inputProps={{ maxLength: 15 }}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="GST Code"
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmAutocomplete
                      options={
                        Array.isArray(currencyOptions) ? currencyOptions : []
                      }
                      getOptionLabel={(option) => option.name}
                      // onOpen={getCurrencyData}
                      value={
                        (Array.isArray(currencyOptions)
                          ? currencyOptions
                          : []
                        ).find(
                          (option) =>
                            String(option.code) ===
                            String(formData.currency?.code)
                        ) || null
                      }
                      onChange={(event, newValue) => {
                        setFormData((prev) => ({
                          ...prev,
                          currency: newValue,
                        }));
                      }}
                      disabled={isDisabled}
                      fullWidth
                      renderInput={(params) => (
                        <DmTextfield
                          {...params}
                          disabled={isDisabled}
                          label="Currency"
                          error={!!formErrors.currency}
                          required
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
        modalTitle={'Country Master'}
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn={'name'}
        sortfield={'name'}
        headerName={'Country Name'}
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

export default CountryMaster;
