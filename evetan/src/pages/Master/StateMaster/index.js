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
  //done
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
  DmTopBar,
  ModifyReason,
  useDmContext,
} from '@dataman-erp/shared';
import { useAuthContext, findMenuItem } from '@dataman-erp/shared-ts';
import {
  getAllStateMaster,
  deleteStateMaster,
  saveStateMaster,
  getStateMaster,
  getModifyHistoryApi,
  getModifyReasonsApi,
} from '../../../services/StateMasterApis';
import CryptoJS from 'crypto-js';
import { MODES } from '../../../components/ENUMS/index';

import { theme } from '../EmployeeMaster/utils';

import SectionHeader from '../LeaveEntry/SectionHeader';
import { useLocation } from 'react-router-dom';
import { useStateMasterContext } from '@dataman-erp/contexts';

const StateMaster = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;
  const [mode, setMode] = useState(MODES.BROWSE);
  const { token, authData, setAuthData } = useAuthContext();
  const userName = authData?.pcsData?.userName;
  console.log('un', userName);

  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;

  // const { formData, setFormData } = useUtilityContext();
  const { formData, setFormData } = useStateMasterContext();
  const [content, setContent] = useState('');
  const isMobile = useMediaQuery('(max-width:600px)');
  const [historyRows, setHistoryRows] = useState([]);
  const [modifyOptions, setModifyOptions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [openCancelModel, setOpenCancelModal] = useState(false);
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };
  const [actionType, setActionType] = useState(null);
  const [formErrors, setFormErrors] = useState({});

  const validateForm = (data) => {
    const errors = {};

    if (!data.name) errors.name = 'State Name is required.';
    if (!data.numericCode) errors.numericCode = 'Numeric Code is required.';
    if (!data.textCode) errors.textCode = 'Text Code is required.';
    if (!data.isUT) errors.isUT = 'Union Territories is required.';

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
  const getdata = async (selectedRow) => {
    console.log('DRRR', selectedRow);
    try {
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getStateMaster(selectedRow, config);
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
        numericCode: response?.data?.data?.numericCode || '',
        textCode: response?.data?.data?.textCode || '',
        isUT: response?.data?.data?.isUT || '',
        preparedInfo: response?.data?.data?.preparedInfo || null,
        modifiedInfo: response?.data?.data?.modifiedInfo || null,
      });
    } catch (error) {
      console.log(error);
      showToast('error', 'Failed to fetch data');
    }
  };

  console.log('FOrmdataaaa', formData);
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
      const response = await getAllStateMaster(payload, config);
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
      throw error;
    }
  };

  const searchColumns = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'numericCode', headerName: 'Numeric Code', flex: 1 },
    { field: 'textCode', headerName: 'Text Code', flex: 1 },
    { field: 'isUT', headerName: 'Union Territories', flex: 1 },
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
          numericCode: formData?.numericCode,
          textCode: formData?.textCode,
          isUT: formData?.isUT,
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
        const res = await saveStateMaster(payload, config);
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
      const res = await deleteStateMaster(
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
      const res = await saveStateMaster(
        {
          code: selectedRow,
          name: formData?.name,
          numericCode: formData?.numericCode,
          textCode: formData?.textCode,
          isUT: formData?.isUT,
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
  const handleReset = () => {
    console.log('Data Saved...!');
    setFormData({
      name: '',
      numericCode: '',
      textCode: '',
      isUT: '0',
      preparedInfo: null,
      modifiedInfo: null,
    });
    setFormErrors({});
    setSelectedRow('');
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
  const hasData = !!selectedRow;
  const isDisabled = mode === MODES.BROWSE;

  const handleSearchClick = () => {
    setIsSearchModalOpen(true);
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
          title="State Master"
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
                <SectionHeader title="State Details" />
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.name}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label=" State Name"
                      inputProps={{ maxLength: 35 }}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="numericCode"
                      value={formData.numericCode}
                      onChange={handleChange}
                      error={!!formErrors.numericCode}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="Numeric Code"
                      inputProps={{ maxLength: 2 }}
                      disabled={isDisabled}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="textCode"
                      value={formData.textCode}
                      onChange={handleChange}
                      // disabled={!isEditable}
                      error={!!formErrors.textCode}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="Text Code"
                      inputProps={{ maxLength: 2 }}
                      disabled={isDisabled}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmAutocomplete
                      options={activeOptions}
                      value={
                        activeOptions.find(
                          (opt) => String(opt.value) === String(formData.isUT)
                        ) || null
                      }
                      onChange={(event, value) =>
                        handleAutoChange('isUT', value)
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
                          error={!!formErrors.isUT}
                          label="Union Territories"
                          variantMode="outlined"
                          fullWidth
                          size="small"
                          disabled={isDisabled}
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
        modalTitle={'State Master'}
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn={'numericCode'}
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
    </ThemeProvider>
  );
};

export default StateMaster;
