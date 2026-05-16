import React, { useCallback, useEffect, useState } from 'react';
import {
  Box,
  Container,
  CssBaseline,
  Grid,
  Paper,
  Tab,
  Tabs,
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
  useDmContext,
  convertDateToUnixTimestamp,
} from '@dataman-erp/shared';
import { useAuthContext, findMenuItem, DmBox } from '@dataman-erp/shared-ts';
import { MODES } from '../../../components/ENUMS/index';

import CryptoJS from 'crypto-js';

import { theme } from '../../Master/EmployeeMaster/utils';

import {
  saveEnvironmentCompanyMaster,
  getModifyHistoryApi,
  getModifyReasonsApi,
  getEnvironmentCompany,
} from '../../../services/EnviroSettingCompanyApis';
import { useLocation, useNavigate } from 'react-router-dom';
import { TabContent } from './TabContent';
import { useEnviroSettingCompanyContext } from '@dataman-erp/contexts';

const EnviroCompany = () => {
  const navigate = useNavigate();
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;

  const { token, authData, setAuthData } = useAuthContext();
  const { formData, setFormData, formErrors, setFormErrors } =
    useEnviroSettingCompanyContext();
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
    if (!data.AGDepartment)
      errors.AGDepartment = 'A/c Group Deaprtment is required.';
    if (!data.AGEmployee) errors.AGEmployee = 'A/c Group Employee is required.';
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
      const decryptedData = decryptData(response?.data?.data, secretKey);
      // console.log('getsingle', decryptedData?.data);

      setFormData({
        //general
        AGDepartment: decryptedData?.acgroupdepartmentcode,
        AGEmployee: decryptedData?.acgroupemployeecode,
        active: decryptedData?.ismonthdays,
        statutoryMonthDays: decryptedData?.statutoryMonthDays,
        leaveYear: decryptedData?.leaveyeartype,
        seniorCitizenAge: decryptedData?.srcitizenage,
        shiftHours: decryptedData?.shiftHours
          ? Number(decryptedData?.shiftHours)?.toFixed(2)
          : '',

        //salary
        otherAllowances1: decryptedData?.other1allowcaption,
        otherAllowances2: decryptedData?.other2allowcaption,
        otherAllowances3: decryptedData?.other3allowcaption,
        otherAllowances4: decryptedData?.other4allowcaption,
        otherAllowances5: decryptedData?.other5allowcaption,
        deductionInfo1: decryptedData?.other1dedcaption,
        deductionInfo2: decryptedData?.other2dedcaption,

        //pf
        pfbasic: decryptedData?.epfbasic
          ? Number(decryptedData?.epfbasic)?.toFixed(2)
          : '',
        pfemployeeper: decryptedData?.epfemployeeper
          ? Number(decryptedData?.epfemployeeper)?.toFixed(2)
          : '',
        pfemployerper: decryptedData?.epfemployerper
          ? Number(decryptedData?.epfemployerper)?.toFixed(2)
          : '',
        epsemployerper: decryptedData?.epsemployerper
          ? Number(decryptedData?.epsemployerper)?.toFixed(2)
          : '',
        esipay: decryptedData?.esipay
          ? Number(decryptedData?.esipay)?.toFixed(2)
          : '',
        esiemployeeper: decryptedData?.esiemployeeper
          ? Number(decryptedData?.esiemployeeper)?.toFixed(2)
          : '',
        esiemployerper: decryptedData?.esiemployerper
          ? Number(decryptedData?.esiemployerper)?.toFixed(2)
          : '',
        esiapplydate: decryptedData?.esiapplydate,
        esicontributionperiod1: decryptedData?.esicontributionperiod1,
        esicontributionperiod2: decryptedData?.esicontributionperiod2,

        //log
        preparedInfo: decryptedData?.preparedInfo,
        modifiedInfo: decryptedData?.modifiedInfo,
      });
      setSelectedRow(decryptedData?.acgroupdepartmentcode?.code);
    } catch (error) {
      console.log(error);
      showToast('error', 'Failed to fetch data');
    }
  };
  useEffect(() => {
    getdata();
  }, []);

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
          acgroupdepartmentcode: formData?.AGDepartment,
          acgroupemployeecode: formData?.AGEmployee,
          ismonthdays: formData?.active,
          statutoryMonthDays: formData?.statutoryMonthDays,
          leaveyeartype: formData?.leaveYear,
          srcitizenage: formData?.seniorCitizenAge,
          shiftHours: formData?.shiftHours,

          // salary
          other1allowcaption: formData?.otherAllowances1,
          other2allowcaption: formData?.otherAllowances2,
          other3allowcaption: formData?.otherAllowances3,
          other4allowcaption: formData?.otherAllowances4,
          other5allowcaption: formData?.otherAllowances5,
          other1dedcaption: formData?.deductionInfo1,
          other2dedcaption: formData?.deductionInfo2,

          // pf
          epfbasic: formData?.pfbasic,
          epfemployeeper: formData?.pfemployeeper,
          epfemployerper: formData?.pfemployerper,
          epsemployerper: formData?.epsemployerper,
          esipay: formData?.esipay,
          esiemployeeper: formData?.esiemployeeper,
          esiemployerper: formData?.esiemployerper,
          esiapplydate: convertDateToUnixTimestamp(formData?.esiapplydate),
          esicontributionperiod1: convertDateToUnixTimestamp(
            formData?.esicontributionperiod1
          ),
          esicontributionperiod2: convertDateToUnixTimestamp(
            formData?.esicontributionperiod2
          ),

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
        // console.log('Payload', payload);

        const config = {
          headers: {
            Authorization: token,
          },
        };
        const res = await saveEnvironmentCompanyMaster(sendData, config);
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
        acgroupdepartmentcode: formData?.AGDepartment,
        acgroupemployeecode: formData?.AGEmployee,
        ismonthdays: formData?.active,
        statutoryMonthDays: formData?.statutoryMonthDays,
        leaveyeartype: formData?.leaveYear,
        srcitizenage: formData?.seniorCitizenAge,
        shiftHours: formData?.shiftHours,

        // salary
        other1allowcaption: formData?.otherAllowances1,
        other2allowcaption: formData?.otherAllowances2,
        other3allowcaption: formData?.otherAllowances3,
        other4allowcaption: formData?.otherAllowances4,
        other5allowcaption: formData?.otherAllowances5,
        other1dedcaption: formData?.deductionInfo1,
        other2dedcaption: formData?.deductionInfo2,

        // pf
        epfbasic: formData?.pfbasic,
        epfemployeeper: formData?.pfemployeeper,
        epfemployerper: formData?.pfemployerper,
        epsemployerper: formData?.epsemployerper,
        esipay: formData?.esipay,
        esiemployeeper: formData?.esiemployeeper,
        esiemployerper: formData?.esiemployerper,
        esiapplydate: convertDateToUnixTimestamp(formData?.esiapplydate),
        esicontributionperiod1: convertDateToUnixTimestamp(
          formData?.esicontributionperiod1
        ),
        esicontributionperiod2: convertDateToUnixTimestamp(
          formData?.esicontributionperiod2
        ),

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
      // console.log('upadte payload', payload);
      const encryptedData = encryptData(payload, secretKey);
      const sendData = { data: encryptedData };
      const res = await saveEnvironmentCompanyMaster(sendData, config);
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
  const tabLabels = ['General', 'ESI/PF', 'Salary'];
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1, backgroundColor: '#ECF0F1', minHeight: '100vh' }}>
        <DmTopBar
          title="Environment Setting (Company)"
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

export default EnviroCompany;
