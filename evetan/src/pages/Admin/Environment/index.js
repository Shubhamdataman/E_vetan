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
  Tab,
  Tabs,
  ThemeProvider,
  Typography,
} from '@mui/material';
import {
  showToast,
  DmConfirmationModal,
  encryptData,
  decryptData,
  // useAuthContext,
  DmTopBar,
  ModifyReason,
  useDmContext,
  convertDateToUnixTimestamp,
  DmAutocomplete,
  DmTextfield,
} from '@dataman-erp/shared';
import { useAuthContext, findMenuItem, DmBox } from '@dataman-erp/shared-ts';
import { MODES } from '../../../components/ENUMS/index';

import CryptoJS from 'crypto-js';

import { theme } from '../../Master/EmployeeMaster/utils';

import {
  getEnvironmentCompany,
  saveEnvironmentMaster,
  getModifyHistoryApi,
  getModifyReasonsApi,
  getSite,
  getMoveracSiteCopy,
} from '../../../services/EnvironmentApis';
import { useLocation, useNavigate } from 'react-router-dom';
import { TabContent } from './TabContent';
import { useEnvironmentContext } from '@dataman-erp/contexts';
import { Check, Close } from '@mui/icons-material';

const Environment = () => {
  const [copyModal, setCopyModal] = useState(false);
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;
  const navigate = useNavigate();
  const { token, authData, setAuthData } = useAuthContext();
  const { formData, setFormData, setFormErrors } = useEnvironmentContext();
  console.log('DF', formData);
  const [openCancelModel, setOpenCancelModal] = useState(false);
  const handleCancelClose = () => {
    setOpenCancelModal(false);
  };
  const [actionType, setActionType] = useState(null);
  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;

  const [content, setContent] = useState('');

  const validateForm = (data) => {
    const errors = {};
    return errors;
  };
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState('');
  const [historyRows, setHistoryRows] = useState([]);
  const [modifyOptions, setModifyOptions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [mode, setMode] = useState(MODES.EDIT);
  const isDisabled = mode === MODES.BROWSE;
  const hasData = !!selectedRow;

  const getdata = async () => {
    try {
      const config = {
        headers: {
          Authorization: token,
        },
      };
      const response = await getEnvironmentCompany(config);
      console.log('res', response?.data?.data);
      const decryptedData = decryptData(response?.data?.data, secretKey);
      console.log('getsingle', decryptedData);

      setFormData({
        siteCode: decryptedData?.siteCode,
        documentheader: decryptedData?.dcumentheader,
        documentfooter: decryptedData?.documentfooter,
        ismanualattendance: decryptedData?.hrIsmanualattendance,
        isdailyattendance: decryptedData?.hrIsdailyattendance,
        ispresentonrestday: decryptedData?.hrIspresentonrestday,
        ispresentonholiday: decryptedData?.hrIspresentonholiday,
        ismannualot: decryptedData?.hrIsmannualot,
        inearlyminutes: decryptedData?.hrInearlyminutes,
        inlateminutes: decryptedData?.hrInlateminutes,
        outearlyminutes: decryptedData?.hrOutearlyminutes,
        maxothours: decryptedData?.hrMaxothours,
        othoursequalsmaxot: decryptedData?.hrOthoursequalsmaxot,
        preparedInfo: decryptedData?.preparedInfo,
        modifiedInfo: decryptedData?.modifiedInfo,
      });

      setSelectedRow(decryptedData?.siteCode);
    } catch (error) {
      console.log(error);
      showToast('error', 'Failed to fetch data');
    }
  };

  useEffect(() => {
    getdata();
  }, []);
  const [site, setSite] = useState([]);
  const [selectedSite, setSelectedSite] = useState(null);
  const getSiteMoveracApi = async (selectedSiteCode) => {
    try {
      const config = {
        headers: {
          Authorization: token,
        },
      };
      const params = {
        siteCode: selectedSiteCode,
      };
      const res = await getMoveracSiteCopy(params, config);
      if (res?.data?.status === 'success') {
        const firstSuccess = res?.data?.info?.[0];

        const message = firstSuccess
          ? `${firstSuccess.description}`
          : 'Copy Successfull :)';
        showToast('success', message);
        const decryptedData = decryptData(res?.data?.data, secretKey);
        setFormData((prev) => ({
          ...prev,
          documentheader: decryptedData?.dcumentheader,
          documentfooter: decryptedData?.documentfooter,
          ismanualattendance: decryptedData?.hrIsmanualattendance,
          isdailyattendance: decryptedData?.hrIsdailyattendance,
          ispresentonrestday: decryptedData?.hrIspresentonrestday,
          ispresentonholiday: decryptedData?.hrIspresentonholiday,
          ismannualot: decryptedData?.hrIsmannualot,
          inearlyminutes: decryptedData?.hrInearlyminutes,
          inlateminutes: decryptedData?.hrInlateminutes,
          outearlyminutes: decryptedData?.hrOutearlyminutes,
          maxothours: decryptedData?.hrMaxothours,
          othoursequalsmaxot: decryptedData?.hrOthoursequalsmaxot,
        }));
      }
      if (res?.data?.status === 'fail') {
        const firstError = res?.data?.error?.[0];

        const message = firstError
          ? `${firstError.code} - ${firstError.description}`
          : 'Something went wrong';

        showToast('error', message);
      }
    } catch (error) {
      console.log('Internal server error', error);
      showToast('error', 'Failed To copy Site Data');
    }
  };
  useEffect(() => {
    if (selectedSite?.code) {
      getSiteMoveracApi(selectedSite?.code);
    }
  }, [selectedSite?.code]);
  console.log('selectedSite', selectedSite);
  const getSiteApi = async () => {
    try {
      const config = {
        headers: {
          Authorization: token,
        },
      };
      const response = await getSite(config);
      setSite(response?.data?.data || []);
    } catch (error) {
      console.log('Internal Server error');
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
          siteCode: formData?.siteCode,
          dcumentheader: formData?.documentheader,
          documentfooter: formData?.documentfooter,
          hrIsmanualattendance: formData?.ismanualattendance,
          hrIsdailyattendance: formData?.isdailyattendance,
          hrIspresentonrestday: formData?.ispresentonrestday,
          hrIspresentonholiday: formData?.ispresentonholiday,
          hrIsmannualot: formData?.ismannualot,
          hrInearlyminutes: formData?.inearlyminutes,
          hrInlateminutes: formData?.inlateminutes,
          hrOutearlyminutes: formData?.outearlyminutes,
          hrMaxothours: formData?.maxothours,
          hrOthoursequalsmaxot: formData?.othoursequalsmaxot,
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
        const encryptedData = encryptData(payload, secretKey);
        const sendData = { data: encryptedData };
        console.log('Payload', payload);

        const config = {
          headers: {
            Authorization: token,
          },
        };
        const res = await saveEnvironmentMaster(sendData, config);
        if (res?.data?.status === 'success') {
          const firstSuccess = res?.data?.info?.[0];

          const message = firstSuccess
            ? `${firstSuccess.description}`
            : 'Something went wrong';
          showToast('success', message);
          setActiveTab(0);
          getdata();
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
        // handleReset();
        navigate(-1);
        setActiveTab(0);
        setFormErrors({});
      }
      setOpenConfirmationModal(false);
    }
  };
  const handleModifySubmit = async ({ data }) => {
    const config = { headers: { Authorization: token } };

    if (actionType === 'DELETE') {
      // await deleteDepartmentMaster(
      //   selectedRow,
      //   {
      //     keyCode: data?.reason?.code,
      //     keyValue: data?.reason?.name,
      //     mode: 'DELETE',
      //     remark: data?.remark || '',
      //     lstCancelReason: null,
      //   },
      //   config
      // );
    }
    if (actionType === 'UPDATE') {
      const payload = {
        siteCode: formData?.siteCode,
        dcumentheader: formData?.documentheader,
        documentfooter: formData?.documentfooter,
        hrIsmanualattendance: formData?.ismanualattendance,
        hrIsdailyattendance: formData?.isdailyattendance,
        hrIspresentonrestday: formData?.ispresentonrestday,
        hrIspresentonholiday: formData?.ispresentonholiday,
        hrIsmannualot: formData?.ismannualot,
        hrInearlyminutes: formData?.inearlyminutes,
        hrInlateminutes: formData?.inlateminutes,
        hrOutearlyminutes: formData?.outearlyminutes,
        hrMaxothours: formData?.maxothours,
        hrOthoursequalsmaxot: formData?.othoursequalsmaxot,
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
      console.log('upadte payload', payload);
      const encryptedData = encryptData(payload, secretKey);
      const sendData = { data: encryptedData };
      const res = await saveEnvironmentMaster(sendData, config);
      if (res?.data?.status === 'success') {
        const firstSuccess = res?.data?.info?.[0];

        const message = firstSuccess
          ? `${firstSuccess.description}`
          : 'Something went wrong';
        showToast('success', message);
        getdata();
        setActiveTab(0);
        handleCancelClose();
        setActionType(null);
      }
      if (res?.data?.status === 'fail') {
        const firstError = res?.data?.error?.[0];

        const message = firstError
          ? `${firstError.code} - ${firstError.description}`
          : 'Something went wrong';
        handleCancelClose();
        showToast('error', message);
      }
    }
  };

  const handleAction = useCallback(
    async (action) => {
      switch (action) {
        case 'Add':
          setMode(MODES.ADD);
          // handleReset();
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
          // setMode(MODES.BROWSE);
          setOpenConfirmationModal(true);
          break;
        case 'Copy':
          setCopyModal(true);
          break;

        default:
          break;
      }
    },
    [formData]
  );
  const handleSearchClick = () => {
    // setIsSearchModalOpen(true);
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

  const [activeTab, setActiveTab] = useState(0);
  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };
  const tabLabels = ['General'];

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1, backgroundColor: '#ECF0F1', minHeight: '100vh' }}>
        <DmTopBar
          title="Environment Setting"
          mode={mode}
          onAction={handleAction}
          onSearchClick={handleSearchClick}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={topBarPermission}
        />
        <DmBox
          sx={{
            height: 'calc(100vh - 64px)', // Adjust based on your DmTopBar height
            overflow: 'auto',
            position: 'relative',
          }}
        >
          <Container maxWidth="lg" sx={{ mt: 2, pb: 2 }}>
            <Paper elevation={4} sx={{ borderRadius: 2, overflow: 'hidden' }}>
              {/* Tabs Header - Make it sticky */}
              <DmBox
                sx={{
                  borderBottom: 1,
                  borderColor: 'divider',
                  bgcolor: '#F5F7FA',
                  position: 'sticky',
                  top: 0,
                  zIndex: 100,
                }}
              >
                <Tabs
                  value={activeTab}
                  onChange={handleTabChange}
                  aria-label="employee master tabs"
                  variant="scrollable"
                  TabIndicatorProps={{ style: { display: 'none' } }}
                  sx={{
                    minHeight: 36,
                    '& .MuiButtonBase-root': {
                      minHeight: 36,
                      p: '6px 16px',
                      fontWeight: 700,
                      color: theme.palette.text.primary,
                      borderRight: '1px solid #DCE4E7',
                    },
                    '& .Mui-selected': {
                      backgroundColor: theme.palette.secondary.main,
                      color: 'white !important',
                    },
                  }}
                >
                  {tabLabels.map((label, index) => (
                    <Tab key={index} label={label} />
                  ))}
                </Tabs>
              </DmBox>
              <DmBox
                sx={{
                  p: { xs: 1, sm: 2 },
                  bgcolor: 'white',
                  maxHeight: 'calc(100vh - 150px)',
                  overflow: 'auto',
                }}
              >
                <TabContent activeTab={activeTab} isDisabled={isDisabled} />
              </DmBox>
            </Paper>
          </Container>
        </DmBox>
      </Box>
      <Dialog
        open={copyModal}
        maxWidth="xs"
        fullWidth
        sx={{ backdropFilter: 'blur(1px)' }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 2,
            py: 1,
            background: 'linear-gradient(90deg, #0f2027, #203a43, #2c5364)',
            borderBottom: '1px solid #1c3d4f',
          }}
        >
          <Typography
            variant="h6"
            component="div"
            sx={{
              color: '#ffffff',
              fontSize: '16px',
              fontWeight: 500,
              letterSpacing: '0.5px',
            }}
          >
            Copy Site
          </Typography>

          <Box sx={{ display: 'flex', gap: 1 }}>
            {/* <IconButton
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,0.08)',
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.2)',
                },
              }}
              // onClick={handleSubmit}
            >
              <Check sx={{ color: '#4cd137', fontSize: 18 }} />
            </IconButton> */}

            <IconButton
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,0.08)',
                '&:hover': {
                  bgcolor: 'rgba(255,255,255,0.2)',
                },
              }}
              onClick={() => setCopyModal(false)}
            >
              <Close sx={{ color: '#ff6b6b', fontSize: 18 }} />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent
          sx={{
            p: 2,
            backgroundColor: '#f4f7fb',
          }}
        >
          <Paper
            elevation={3}
            sx={{
              p: 1.5,
              mt: 1,
              borderRadius: 2,
              backgroundColor: '#ffffff',
              border: '1px solid #cfd8dc',
              boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
            }}
          >
            <Grid container spacing={2.5} alignItems="center">
              <Grid item xs={12} sm={12} md={12}>
                <DmAutocomplete
                  required
                  options={site || []}
                  size="small"
                  onOpen={getSiteApi}
                  getOptionLabel={(option) => option.name}
                  value={selectedSite}
                  onChange={(event, newValue) => {
                    setSelectedSite(newValue);
                    setCopyModal(false);
                  }}
                  fullWidth
                  disabled={isDisabled}
                  renderInput={(params) => (
                    <DmTextfield
                      {...params}
                      required
                      label="Site"
                      disabled={isDisabled}
                      placeholder="Select Site"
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
        </DialogContent>
      </Dialog>
      <DmConfirmationModal
        state={content}
        openCloseModal={openConfirmationModal}
        handleCloseModal={handleConfirmationModal}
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

export default Environment;
