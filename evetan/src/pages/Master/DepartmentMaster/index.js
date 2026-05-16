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
  useUtilityContext,
  getUnixTimestamp,
  DmTopBar,
  ModifyReason,
  DmSite,
  useDmContext,
} from '@dataman-erp/shared';
//done
import { useAuthContext, findMenuItem } from '@dataman-erp/shared-ts';
import { MODES } from '../../../components/ENUMS/index';

import CryptoJS from 'crypto-js';

import { theme } from '../EmployeeMaster/utils';
import {
  getDepartmentMaster,
  getAllDepartmentMaster,
  deleteDepartmentMaster,
  saveDepartmentMaster,
  getModifyHistoryApi,
  getModifyReasonsApi,
  getAllSites,
  saveSiteApi,
  getSelectedSite,
} from '../../../services/DepartmentApis';
import SectionHeader from '../LeaveEntry/SectionHeader';
import { useLocation } from 'react-router-dom';
import { useDepartmentMasterContext } from '@dataman-erp/contexts';

const DepartmentMaster = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;

  const { token, authData, setAuthData } = useAuthContext();
  const userName = authData?.pcsData?.userName;
  console.log('un', userName);
  const [openCancelModel, setOpenCancelModal] = useState(false);
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };
  const [actionType, setActionType] = useState(null);
  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;
  const { formData, setFormData } = useDepartmentMasterContext();

  const [content, setContent] = useState('');
  const isMobile = useMediaQuery('(max-width:600px)');

  const [formErrors, setFormErrors] = useState({});
  const validateForm = (data) => {
    const errors = {};

    if (!data.name) errors.name = 'Department Name is required.';
    if (!data.shortName) errors.shortName = 'Short Name is required.';
    if (!data.isActiveTag) errors.isActiveTag = 'Active is required.';

    return errors;
  };
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState('');
  const [historyRows, setHistoryRows] = useState([]);
  const [modifyOptions, setModifyOptions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [mode, setMode] = useState(MODES.BROWSE);
  const isDisabled = mode === MODES.BROWSE;
  const hasData = !!selectedRow;

  const handleSelectedOrders = (selectedRows) => {
    setSelectedRow(selectedRows.subcode);
  };

  const getdata = async (selectedRow) => {
    try {
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getDepartmentMaster(selectedRow, config);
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
        shortName: response?.data?.data?.shortName || '',
        isActiveTag: response?.data?.data?.isActive || '',
        preparedInfo: response?.data?.data?.preparedInfo || '',
        modifiedInfo: response?.data?.data?.modifiedInfo || '',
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
      // const encryptedData = encryptData(payload, secretKey);
      // const sendData = { data: encryptedData };
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getAllDepartmentMaster(payload, config);
      console.log('respponse', response);

      return response?.data;
    } catch (error) {
      console.error(error);
      throw error;
    }
  };
  const searchColumns = [
    { field: 'name', headerName: 'Department', flex: 1.5 },
    { field: 'manualcode', headerName: 'Manual Code', flex: 1 },
    { field: 'shortname', headerName: 'Short Name', flex: 1 },
    { field: 'nature', headerName: 'Nature', flex: 1 },
    { field: 'isactive', headerName: 'Active', flex: 1 },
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
          shortName: formData?.shortName || '',
          isActive: formData?.isActiveTag,
          manualCode: formData?.manualCode || null,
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

        const config = {
          headers: {
            Authorization: token,
          },
        };
        const res = await saveDepartmentMaster(payload, config);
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
      const res = await deleteDepartmentMaster(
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
      const res = await saveDepartmentMaster(
        {
          code: selectedRow,
          name: formData?.name || '',
          shortName: formData?.shortName || '',
          isActive: formData?.isActiveTag,
          manualCode: formData?.manualCode || null,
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
      manualCode: '',
      shortName: '',
      isActiveTag: '1',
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
  const [manageSiteModalOpen, setManageSiteModalOpen] = useState(false);
  const manageSiteColumns = [
    { field: 'name', headerName: 'Site Name', flex: 1 },
  ];
  const config = {
    headers: {
      Authorization: token,
    },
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
    try {
      const res = await getSelectedSite(selectedRow, payload, config);
      setSelectedSite(res?.data?.data);
      console.log('sskkk', res);
    } catch (err) {
      console.error('API ERROR', err);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1, backgroundColor: '#ECF0F1', minHeight: '100vh' }}>
        <DmTopBar
          title="Department Master"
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
                <SectionHeader title="Department Details" />
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="name"
                      value={formData.name}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.name}
                      inputProps={{ maxLength: 35 }}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label=" Department Name"
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="manualCode"
                      value={formData.manualCode}
                      onChange={handleChange}
                      disabled={true}
                      error={!!formErrors.manualCode}
                      inputProps={{ maxLength: 10 }}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="Manual Code"
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmTextfield
                      name="shortName"
                      value={formData.shortName}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.shortName}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="Short Name"
                      inputProps={{ maxLength: 2 }}
                      required
                    />
                  </Grid>
                  <Grid item xs={12} sm={6} md={6}>
                    <DmAutocomplete
                      options={activeOptions}
                      value={
                        activeOptions.find(
                          (opt) =>
                            String(opt.value) === String(formData.isActiveTag)
                        ) || null
                      }
                      onChange={(event, value) =>
                        handleAutoChange('isActiveTag', value)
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
                          required
                          error={!!formErrors.isActiveTag}
                          disabled={isDisabled}
                          variantMode="outlined"
                          fullWidth
                          size="small"
                          label="Active"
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
        modalTitle={'Department Master'}
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn={'name'}
        sortfield={'name'}
        headerName={'Department'}
        selectLinkedUserClick={handleSelectedOrders}
        isMobile={isMobile}
        isSelect={false}
        fetchRows={fetchRows}
        getRowId={(row) => row.subcode}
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
        // selectLinkedUserClick={(selected) => {
        //   // getEmployeeById(subcode);
        //   console.log('selected', selected);
        // }}
        selectLinkedUserClick={handleSaveSites}
        isMobile={isMobile}
        // specificColumn
        sortfield={'name'}
        fetchRows={getAllSites}
        getRowId={(row) => row.code}
        config={config}
        queryParams={{ code: selectedRow }}
        code={'code'}
        selectedSite={selectedSite}
      />
    </ThemeProvider>
  );
};

export default DepartmentMaster;
