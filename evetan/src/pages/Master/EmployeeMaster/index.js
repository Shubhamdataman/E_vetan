import {
  Container,
  CssBaseline,
  IconButton,
  Paper,
  Tab,
  Tabs,
  ThemeProvider,
  Tooltip,
  useMediaQuery,
} from '@mui/material';
//done
import {
  DmBox,
  // DmTopBar,
  // useAuthContext,
  DmSearchModal,
  DmConfirmationModal,
  showToast,
  Loader,
  ModifyReason,
  useDmContext,
} from '@dataman-erp/shared';
import { useCallback, useEffect, useRef, useState } from 'react';
import {
  MODES,
  employeeMasterAttachmentRuleCode,
} from '../../../components/ENUMS/index';
import { theme } from './utils';
import { TabContent } from './TabContent';
import { useDispatch, useSelector } from 'react-redux';
import {
  DmManageAttachment,
  findMenuItem,
  useAuthContext,
  DmUserModal,
  DmTopBar,
} from '@dataman-erp/shared-ts';
import {
  resetEmployeeData,
  resetDetails1Data,
  resetSalaryStructureData,
  setEmployeeData,
  updateEmployeeImage,
  updateSalaryStructure,
  setDetails1Data,
  clearAllValidation,
  setValidationError,
  updateEmployeeData,
  updateMasterData,
  updateLeaveStructure,
  // Details1 validation actions
  details1SetValidationError,
  details1ClearAllValidation,
  details1ClearValidationError,
  salaryStructureSetValidationError,
  salaryStructureClearAllValidation,
  salaryStructureClearValidationError,
  resetLeaveStructureData,
  setEmpMode,
} from '@dataman-erp/redux_states';
import { fetchMasterData } from './employeeMasterThunks';
import { useOnSave } from './OnSave';
import {
  checkUserAvailability,
  deleteAttachment,
  deleteEmp,
  getAllAttachments,
  getAllEmployees,
  getDefaultValueByRuleCode,
  getLeaveNature,
  getModifyHistoryApi,
  getModifyReason,
  getUserRole,
  giveRemark,
  moveRecEmployee,
  saveUploadedAttachment,
  saveUserMaster,
  viewImage,
} from '../../../services/employeeMasterApis/api';
import { moveRec } from './moveRec';
import { validationRules, validateAllFields } from './validationRules';
import { useLocation } from 'react-router-dom';
import UserIcon from '@mui/icons-material/PersonAddAlt';
import { createTheme } from '@mui/material/styles';

// ─── Enhanced Theme ────────────────────────────────────────────────────────────
const enhancedTheme = createTheme({
  ...theme,
  typography: {
    fontFamily: "'Poppins', sans-serif",
    fontSize: 12,
  },
  palette: {
    ...theme.palette,
    primary: { main: '#2C3E50', light: '#818CF8', dark: '#3730A3' },
    secondary: { main: '#7C3AED', light: '#A78BFA', dark: '#5B21B6' },
    success: { main: '#059669' },
    error: { main: '#DC2626' },
    warning: { main: '#D97706' },
  },
  components: {
    MuiTab: {
      styleOverrides: {
        root: {
          fontFamily: "'Poppins', sans-serif",
          fontWeight: 600,
          fontSize: '0.72rem',
          letterSpacing: '0.03em',
          textTransform: 'uppercase',
          minHeight: 38,
          padding: '6px 14px',
          transition: 'all 0.25s ease',
          borderRight: '1px solid rgba(79,70,229,0.12)',
          color: '#64748B',
          '&:hover': {
            color: '#4F46E5',
            backgroundColor: 'rgba(79,70,229,0.06)',
          },
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          fontFamily: "'Poppins', sans-serif",
        },
      },
    },
  },
});

// ─── Tab Icon Map ──────────────────────────────────────────────────────────────
const TAB_COLORS = [
  {
    bg: 'linear-gradient(135deg,#4F46E5,#7C3AED)',
    shadow: 'rgba(79,70,229,0.35)',
  },
  {
    bg: 'linear-gradient(135deg,#0891B2,#06B6D4)',
    shadow: 'rgba(8,145,178,0.35)',
  },
  {
    bg: 'linear-gradient(135deg,#059669,#10B981)',
    shadow: 'rgba(5,150,105,0.35)',
  },
  {
    bg: 'linear-gradient(135deg,#D97706,#F59E0B)',
    shadow: 'rgba(217,119,6,0.35)',
  },
  {
    bg: 'linear-gradient(135deg,#DC2626,#F87171)',
    shadow: 'rgba(220,38,38,0.35)',
  },
];

const EmployeeMaster = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;

  const dispatch = useDispatch();
  const { token } = useAuthContext();
  // const isMobile = useMediaQuery('(max-width:600px)');
  const employeeData = useSelector((state) => state.employeeMaster);
  const details1Data = useSelector((state) => state.details1);
  const empLeaveStructureDTO = useSelector(
    (state) => state.leaveStructure?.empLeaveStructureDTO
  );
  const salaryStructureData = useSelector((state) => state.salaryStructure);
  const [modifyModal, setModifyModal] = useState(false);
  const [selectedRow, setSelectedRow] = useState('');
  const [openCloseModal, setOpenCloseModal] = useState(false);
  const [content, setContent] = useState('');
  // const [mode, setMode] = useState(MODES.BROWSE);
  const mode = employeeData.mode;
  const [activeTab, setActiveTab] = useState(0);
  const activeTabRef = useRef(activeTab);
  const [manageAttachmentOpen, setManageAttachmentOpen] = useState(false);
  const [userModalOpen, setUserModalOpen] = useState(false);
  // Update ref whenever activeTab changes
  useEffect(() => {
    activeTabRef.current = activeTab;
  }, [activeTab]);

  const [cities, setCities] = useState([]);

  const [hasData, setHasData] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [modifyHistory, setModifyHistory] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [modifyReasons, setModifyReasons] = useState([]);
  const [setManageSiteModalOpen] = useState(false);
  const isDisabled = mode === MODES.BROWSE;
  // useEffect(() => {
  //   console.log("modeeeee", employeeData);
  // }, [mode]);

  useEffect(() => {
    if (employeeData?.subCode) {
      setHasData(true);
    } else {
      setHasData(false);
    }
  }, [employeeData, hasData]);

  // Create refs for all data sources
  const employeeDataRef = useRef(employeeData);
  const details1DataRef = useRef(details1Data);
  const salaryStructureDataRef = useRef(salaryStructureData);
  const empLeaveStructureDTORef = useRef(empLeaveStructureDTO);

  // Update refs whenever Redux state changes
  useEffect(() => {
    employeeDataRef.current = employeeData;
  }, [employeeData]);

  useEffect(() => {
    details1DataRef.current = details1Data;
  }, [details1Data]);

  useEffect(() => {
    salaryStructureDataRef.current = salaryStructureData;
  }, [salaryStructureData]);

  useEffect(() => {
    empLeaveStructureDTORef.current = empLeaveStructureDTO;
  }, [empLeaveStructureDTO]);

  // FIXED: Use refs instead of direct state in getTabValidationConfig
  const getTabValidationConfig = useCallback(
    (tabIndex) => {
      const configs = {
        0: {
          slice: 'employeeMaster',
          getData: () => employeeDataRef.current, // Use ref
          rules: 'general',
          clearAction: clearAllValidation,
          setErrorAction: setValidationError,
        },
        1: {
          slice: 'details1',
          getData: () => details1DataRef.current, // Use ref
          rules: 'details1',
          clearAction: details1ClearAllValidation,
          setErrorAction: details1SetValidationError,
        },
        2: {
          slice: 'salaryStructure',
          getData: () => salaryStructureDataRef.current, // Use ref
          rules: 'salaryStructure',
          clearAction: salaryStructureClearAllValidation, // Make sure to import this
          setErrorAction: salaryStructureSetValidationError, // Make sure to import this
        },
        3: {
          slice: 'leaveStructure',
          getData: () => empLeaveStructureDTORef.current || {}, // Use ref
          rules: 'leaveStructure',
          clearAction: clearAllValidation,
          setErrorAction: setValidationError,
        },
        4: {},
      };

      return configs[tabIndex] || null;
    },
    [] // Empty dependency array - using refs so no dependencies needed
  );

  // FIXED: Add debug to see what data is being validated
  const validateBeforeSave = useCallback(() => {
    const currentActiveTab = activeTabRef.current;
    // Helper function to get tabs to validate based on condition
    const getTabsToValidate = () => {
      const currentEmployeeData = employeeDataRef.current;
      const isDailyWages = currentEmployeeData?.isDailyWages === '1';
      const isInactiveAndNoData =
        currentEmployeeData?.isActive === '2' && !hasData;

      if (isInactiveAndNoData) {
        // Validate current tab + all previous tabs
        return Array.from({ length: currentActiveTab + 1 }, (_, i) => i);
      } else {
        // Validate ALL tabs except Salary Structure (tab 2) if daily wages
        const tabs = [0, 1, 3, 4];
        if (!isDailyWages) {
          tabs.splice(2, 0, 2); // Insert tab 2 if not daily wages
        }
        return tabs;
      }
    };
    const tabsToValidate = getTabsToValidate();

    for (let i = 0; i <= currentActiveTab; i++) {
      tabsToValidate.push(i);
    }

    // console.log('=== VALIDATION START ===');
    // console.log('Current tab:', currentActiveTab);
    // console.log('Tabs to validate:', tabsToValidate);
    // console.log('employeeData from ref:', employeeDataRef.current);
    // console.log('details1Data from ref:', details1DataRef.current);

    // Phase 1: Clear all validation
    tabsToValidate.forEach((tabIndex) => {
      const config = getTabValidationConfig(tabIndex);
      if (config?.clearAction) {
        dispatch(config.clearAction());
      }
    });

    // Phase 2: Validate each tab
    const validationResults = tabsToValidate.map((tabIndex) => {
      const config = getTabValidationConfig(tabIndex);
      // console.log(`Validating tab ${tabIndex}:`, config?.rules);

      if (!config || !validationRules[config.rules]) {
        return { tabIndex, isValid: true, errors: {}, config };
      }

      const data = config.getData();
      // console.log(`Data for tab ${tabIndex} (${config.rules}):`, data);

      const result = validateAllFields(data, validationRules[config.rules]);
      // console.log(`Validation result for tab ${tabIndex}:`, result);

      return { tabIndex, ...result, config };
    });

    // Phase 3: Dispatch errors
    validationResults.forEach(({ isValid, errors, config }) => {
      if (!isValid && config?.setErrorAction) {
        // console.log(`Dispatching errors for ${config.slice}:`, errors);
        Object.entries(errors).forEach(([field, error]) => {
          dispatch(config.setErrorAction({ field, error }));
        });
      }
    });

    const allValid = validationResults.every((result) => result.isValid);
    // console.log('=== VALIDATION END - All valid:', allValid, '===');

    return allValid;
  }, [getTabValidationConfig, dispatch]);

  const handleSave = () => {
    // console.log('Save clicked, validating...');

    if (!validateBeforeSave()) {
      // Determine which tabs failed for better error message
      // const failedTabNames = [];
      // const tabNames = ['General', 'Details 1', 'Salary Structure', 'Leave Structure', 'Bank Details'];

      // You could track which tabs failed in validateBeforeSave and return that info
      // For now, show a general message
      if (employeeData?.isActive === '2' && !hasData) {
        showToast(
          'error',
          'Please fill all required fields in the current tab'
        );
      } else {
        showToast('error', 'Please fill all required fields in all tabs');
      }
      return;
    }

    if (mode === MODES.EDIT && employeeData?.subCode !== undefined) {
      setModifyModal(true);
    } else {
      setContent('save the employee.');
      setOpenCloseModal(true);
    }
  };
  /* TOP Bar END */
  const handleCloseModal = async (state) => {
    if (state === false) {
      setOpenCloseModal(false);
    } else {
      if (content === 'delete the employee.') {
        setModifyModal(true);
      }
      if (content === 'save the employee.') {
        const isSaved = await onSave();
        console.log('isSaved', isSaved);
        if (isSaved) {
          // dispatch(setEmpMode(MODES.BROWSE));

          // dispatch(clearAllValidation());
          // dispatch(resetEmployeeData());
          // dispatch(resetSalaryStructureData());
          // dispatch(resetLeaveStructureData());
          // fetchLeaveNature();
          setActiveTab(0);
        }
      }
      if (content === 'You want to close.') {
        // handleClose();
      }
      if (content === 'cancel the changes.') {
        dispatch(clearAllValidation());
        dispatch(resetEmployeeData());
        dispatch(resetSalaryStructureData());
        dispatch(resetLeaveStructureData());
        setActiveTab(0);
      }
      setOpenCloseModal(false);
    }
  };
  const searchColumns = [
    { field: 'name', headerName: 'Name', flex: 1 },
    { field: 'displayname', headerName: 'Display Name', flex: 1 },
    { field: 'add1', headerName: 'Address', flex: 1 },
    { field: 'cityname', headerName: 'City', flex: 1 },
    { field: 'pin', headerName: 'Pin', flex: 1 },
    { field: 'phone', headerName: 'Phone', flex: 1 },
    { field: 'mobile', headerName: 'Mobile', flex: 1 },
    { field: 'email', headerName: 'Email', flex: 1 },
  ];
  const handleModifyClose = () => {
    setModifyModal(false);
  };
  const onSave = useOnSave(
    employeeData,
    details1Data,
    empLeaveStructureDTO,
    salaryStructureData
  );
  const tabLabels = [
    'General',
    'Details 1',
    'Salary Structure',
    'Leave Structure',
    'Bank Account Detail',
  ];
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const config = {
    headers: {
      Authorization: token,
    },
  };

  useEffect(() => {
    fetchLeaveNature();
  }, [mode]);

  const fetchLeaveNature = async () => {
    try {
      const response = await getLeaveNature(config);
      const leaveNatureData = response?.data?.data || [];
      dispatch(
        updateMasterData({
          key: 'leaveNature',
          data: leaveNatureData,
        })
      );
    } catch (error) {
      console.error('Error fetching leave nature data:', error);
    }
  };

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const callAPIS = async () => {
    setIsLoading(true);
    try {
      await dispatch(fetchMasterData(config));
    } catch (error) {
      console.error('Error fetching master data:', error);
      showToast('error', 'Failed to fetch master data');
    } finally {
      setIsLoading(false);
    }
  };
  // Handler for TopBar actions
  const handleAction = useCallback(
    (action) => {
      switch (action) {
        case 'Add':
          // console.log("aDd hit")
          dispatch(clearAllValidation());
          dispatch(resetEmployeeData());
          dispatch(resetDetails1Data());
          dispatch(resetSalaryStructureData());
          dispatch(resetLeaveStructureData());
          dispatch(setEmpMode(MODES.ADD));
          callAPIS();
          setActiveTab(0);
          fetchLeaveNature();
          break;
        case 'Edit':
          callAPIS();
          dispatch(setEmpMode(MODES.EDIT));
          break;
        case 'Delete':
          // setInitialData(emptyEmployeeData);
          // setFormData({});
          setContent('delete the employee.');
          setOpenCloseModal(true);
          dispatch(setEmpMode(MODES.BROWSE));
          break;
        case 'Print':
          // console.log(`Printing Employee: ${employeeData.employeeId}`);
          break;
        case 'Save':
          handleSave();
          break;
        case 'Cancel':
          // setFormData(formData);
          dispatch(setEmpMode(MODES.BROWSE));
          setContent('cancel the changes.');
          setOpenCloseModal(true);
          break;
        case 'ManageSite':
          setManageSiteModalOpen(true);

          break;
        case 'ManageFile':
          setManageAttachmentOpen(true);
          break;
        case 'CreateUser':
          setUserModalOpen(true);
          break;
        default:
          break;
      }
    },
    [employeeData]
  );
  // --- Search Modal Handlers ---
  const handleSearchClick = () => {
    setIsSearchModalOpen(true);
  };

  const handleEmployeeSelect = (employee) => {
    // setInitialData(employee);
    // setFormData(employee);
    dispatch(setEmpMode(MODES.BROWSE));
    setIsSearchModalOpen(false);
  };

  const getEmployeeById = async (id) => {
    callAPIS();
    setSelectedRow(id);
    dispatch(clearAllValidation());
    dispatch(resetEmployeeData());
    dispatch(resetSalaryStructureData());
    dispatch(resetLeaveStructureData());
    setActiveTab(0);
    setIsLoading(true);
    try {
      const queryParams = {
        subCode: id?.subcode,
      };

      const response = await moveRecEmployee(queryParams, config);
      const responseData = response?.data?.data;

      const currentEmployeeData = employeeData;
      const currentSalaryData = salaryStructureData;
      const currentDetails1Data = details1Data;
      const leaveStructureData = empLeaveStructureDTO;
      const mergedData = moveRec(
        currentEmployeeData,
        responseData,
        currentSalaryData,
        currentDetails1Data,
        leaveStructureData
      );
      fetchLeaveNature();
      dispatch(setEmployeeData(mergedData.employeeData));
      dispatch(updateSalaryStructure(mergedData.salaryData));
      dispatch(setDetails1Data(mergedData.details1Data));
      dispatch(updateLeaveStructure(mergedData.leaveStructureData));
      if (
        Array.isArray(responseData?.bankAccountDetailDtoList) &&
        responseData?.bankAccountDetailDtoList.length > 0
      ) {
        dispatch(
          updateMasterData({
            key: 'bankAccountDetails',
            data: responseData?.bankAccountDetailDtoList,
          })
        );
      }

      const isImagePresent = responseData?.attachmentDTO?.fileLink
        ? true
        : false;
      dispatch(updateEmployeeData({ isImagePresent: isImagePresent }));

      if (isImagePresent) {
        const queryParams = {
          fileLink: responseData?.attachmentDTO?.fileLink,
          ruleCode: responseData?.attachmentDTO?.ruleCode,
        };
        const imageResponse = await viewImage(queryParams, config);
        //  // console.log('imageResponse', imageResponse);
        const base64Data = imageResponse?.data;
        const fileType = imageResponse?.fileType || 'image/jpeg';

        if (base64Data) {
          let previewUrl = base64Data;
          if (!base64Data.startsWith('data:')) {
            const mimeType = fileType || 'image/jpeg';
            previewUrl = `data:${mimeType};base64,${base64Data}`;
          }

          dispatch(
            updateEmployeeImage({
              file: null,
              previewUrl: previewUrl,
            })
          );
        }
      }

      const manageAttachmentData = await getDefaultValueByRuleCode(
        employeeMasterAttachmentRuleCode,
        config
      );
      if (manageAttachmentData) {
        dispatch(
          updateMasterData({
            key: 'manageAttachment',
            data: manageAttachmentData,
          })
        );
        // setAttachmentRules(manageAttachmentData);
      }
    } catch (error) {
      console.error('Error fetching employee data:', error);
      showToast('error', 'Failed to load employee data');
    } finally {
      setIsLoading(false);
    }
  };

  const handleDelete = async () => {
    const payload = employeeData?.modifyReasonMdlDTO;
    const queryParams = {
      subCode: employeeData?.subCode,
    };
    try {
      const deleteResponse = await deleteEmp(queryParams, payload, config);

      if (deleteResponse?.status === 'success') {
        const firstSuccess = deleteResponse?.info?.[0];
        const message = firstSuccess
          ? `${firstSuccess.description}`
          : 'Something went wrong';
        showToast('success', message);
        dispatch(clearAllValidation());
        dispatch(resetEmployeeData());
        dispatch(resetSalaryStructureData());
        dispatch(resetLeaveStructureData());
        setActiveTab(0);
      }
      if (deleteResponse?.status === 'fail') {
        const firstError = deleteResponse?.error?.[0];

        const message = firstError
          ? `${firstError.code} - ${firstError.description}`
          : 'Something went wrong';

        showToast('error', message);
        handleModifyClose();
      }
    } catch (error) {
      console.error('Error deleting employee:', error);
      showToast('error', 'Failed to delete employee');
    }
  };

  const callModifyReasonHistoryApis = async (id) => {
    // console.log('callModifyReasonHistoryApis');
    try {
      const queryParams = {
        code: id?.subcode,
      };
      const response = await getModifyHistoryApi(queryParams, config);
      // console.log('getModifyHistoryApi', response);
      const mappedData =
        response?.data?.data?.map((item, index) => ({
          id: index + 1,
          reason: item?.modifyReason,
          remark: item?.remark,
          mode: item?.mode,
          dateTime: item?.dateTime,
          userName: item?.userName,
          accountUnit: item.siteSName,
        })) || [];

      setModifyHistory(mappedData);
    } catch (error) {
      console.error(error);
    }
  };

  const fetchModifyReasons = async () => {
    try {
      // console.log('fetchModifyReasons');
      const res = await getModifyReason(config);
      setModifyReasons(res?.data?.data || []);
    } catch {
      setModifyReasons([]);
    }
  };

  const handleModifySubmit = ({ data }) => {
    if (mode === MODES.BROWSE) {
      handleDelete();
      return;
    }
    const isSaved = onSave();
    // console.log("modify", isSaved);
    if (isSaved) {
      //dispatch(setEmpMode(MODES.BROWSE));
      setModifyModal(false);
      // dispatch(clearAllValidation());
      // dispatch(resetEmployeeData());
      // dispatch(resetSalaryStructureData());
      // dispatch(resetLeaveStructureData());
      // setActiveTab(0);
    }
  };

  const handleModifyChange = (data) => {
    // console.log('Modify data:', data);
    dispatch(
      updateEmployeeData({
        modifyReasonMdlDTO: {
          ...data,
          keyCode: data.reason?.code || '',
          keyValue: data.reason?.name || '',
          mode: mode === MODES.EDIT ? 'UPDATE' : 'DELETE',
          lstCancelReason: null,
        },
      })
    );
  };

  const handleCloseManageAttachment = () => {
    setManageAttachmentOpen(false);
  };

  const handleCreateUser = async (userData) => {
    const payload = {
      subCode: userData.subCode,
      loginUserName: userData.loginUserName,
      role: userData.role,
    };
    try {
      const response = await saveUserMaster(payload, config);
      if (response?.status === 'success') {
        showToast('success', 'User created successfully');
        setUserModalOpen(false);
        dispatch(clearAllValidation());
        dispatch(resetEmployeeData());
        dispatch(resetSalaryStructureData());
        dispatch(resetLeaveStructureData());
        setActiveTab(0);
        getEmployeeById({ subcode: userData.subCode });
      } else {
        showToast('error', 'Failed to create user');
      }
    } catch (error) {
      console.error('Error creating user:', error);
      showToast('error', 'An error occurred while creating the user');
    }
  };

  const createUser = () => {
    // if (
    //   employeeData?.loginUserName !== '' ||
    //   employeeData?.loginUserName === undefined
    // ) {
    //   return null;
    // }
    return (
      <Tooltip title="Create User">
        <IconButton
          color="inherit"
          onClick={() => handleAction('CreateUser')}
          size="small"
        >
          <UserIcon />
        </IconButton>
      </Tooltip>
    );
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700;800&display=swap');
        * { font-family: 'Poppins', sans-serif !important; }
        ::-webkit-scrollbar { width: 5px; height: 5px; }
        ::-webkit-scrollbar-track { background: #F1F5F9; border-radius: 10px; }
        ::-webkit-scrollbar-thumb { background: #2C3E50; border-radius: 10px; }
        .tab-pill { transition: all 0.3s cubic-bezier(0.4,0,0.2,1) !important; }
      `}</style>
      <ThemeProvider theme={enhancedTheme}>
        <CssBaseline />

        {/* Loading Overlay */}
        {isLoading && <Loader content="Employee" />}

        <DmBox
          sx={{
            flexGrow: 1,
            background:
              'linear-gradient(135deg, #EEF2FF 0%, #F5F3FF 40%, #EFF6FF 100%)',
            minHeight: '100vh',
            position: 'relative',
            filter: isLoading ? 'blur(2px)' : 'none',
            transition: 'filter 0.3s ease',
          }}
        >
          <DmTopBar
            title="Employee Master"
            mode={mode}
            onAction={handleAction}
            onSearchClick={handleSearchClick}
            hasData={hasData}
            MODES={MODES}
            permissions={topBarPermission}
            customButton={createUser()}
            theme={enhancedTheme}
          />
          {/* Main Content Area - This will scroll */}
          <DmBox
            sx={{
              height: 'calc(100vh - 64px)', // Adjust based on your DmTopBar height
              overflow: 'auto',
              position: 'relative',
            }}
          >
            <Container maxWidth="lg" sx={{ mt: 2, pb: 2 }}>
              <Paper
                elevation={4}
                sx={{
                  borderRadius: '16px',
                  overflow: 'hidden',
                  border: '1px solid rgba(79,70,229,0.1)',
                  boxShadow:
                    '0 4px 32px rgba(79,70,229,0.08), 0 1px 4px rgba(0,0,0,0.04)',
                }}
              >
                {/* Tabs Header */}
                <DmBox
                  sx={{
                    borderBottom: '1px solid rgba(79,70,229,0.1)',
                    background:
                      'linear-gradient(90deg, #FAFAFA 0%, #F8F7FF 100%)',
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
                      minHeight: 40,
                      px: 1,
                      pt: 0.5,
                      '& .MuiButtonBase-root': {
                        minHeight: 34,
                        borderRadius: '8px 8px 0 0',
                        mx: 0.25,
                        fontWeight: 600,
                        fontSize: '0.7rem',
                        letterSpacing: '0.04em',
                        textTransform: 'uppercase',
                        color: '#64748B',
                        border: 'none',
                        '&:hover': {
                          color: '#4F46E5',
                          backgroundColor: 'rgba(79,70,229,0.07)',
                        },
                      },
                      '& .Mui-selected': {
                        background:
                          'linear-gradient(135deg, #4F46E5, #7C3AED) !important',
                        color: 'white !important',
                        boxShadow: '0 4px 12px rgba(79,70,229,0.3)',
                      },
                    }}
                  >
                    {tabLabels.map((label, index) => {
                      const isSalaryTab = index === 2;
                      const isDisabledTab = employeeData?.isDailyWages === '1';
                      return (
                        <Tab
                          key={index}
                          label={label}
                          className="tab-pill"
                          disabled={isSalaryTab && isDisabledTab}
                          onClick={(e) => {
                            if (isSalaryTab && isDisabledTab) {
                              e.preventDefault();
                              return false;
                            }
                          }}
                          sx={{
                            opacity: isSalaryTab && isDisabledTab ? 0.5 : 1,
                            cursor:
                              isSalaryTab && isDisabledTab
                                ? 'not-allowed'
                                : 'pointer',
                            '&.Mui-disabled': {
                              backgroundColor: 'rgba(148, 163, 184, 0.2)',
                              color: 'rgba(148, 163, 184, 0.6) !important',
                            },
                            '&.Mui-selected': {
                              background: `${TAB_COLORS[index]?.bg} !important`,
                              boxShadow: `0 4px 12px ${TAB_COLORS[index]?.shadow} !important`,
                            },
                          }}
                        />
                      );
                    })}
                  </Tabs>
                </DmBox>
                <DmBox
                  sx={{
                    p: { xs: 1, sm: 2 },
                    bgcolor: 'white',
                    maxHeight: 'calc(100vh - 145px)',
                    overflow: 'auto',
                  }}
                >
                  <TabContent
                    activeTab={activeTab}
                    isDisabled={isDisabled}
                    cities={cities}
                  />
                </DmBox>
              </Paper>
            </Container>
          </DmBox>
        </DmBox>
        <DmSearchModal
          isSearchModalOpen={isSearchModalOpen}
          setIsSearchModalOpen={setIsSearchModalOpen}
          searchColumns={searchColumns}
          modalTitle={'Employees'}
          isSelect={false}
          selectLinkedUserClick={(subcode) => {
            getEmployeeById(subcode);
          }}
          // isMobile={isMobile}
          // specificColumn
          sortfield={'name'}
          fetchRows={getAllEmployees}
          getRowId={(row) => row.subcode}
          config={config}
        />

        <DmConfirmationModal
          state={content}
          openCloseModal={openCloseModal}
          handleCloseModal={handleCloseModal}
        />

        <ModifyReason
          openCancelModel={modifyModal}
          handleCancelClose={handleModifyClose}
          selectedRow={selectedRow}
          onSubmit={handleModifySubmit}
          fetchHistory={callModifyReasonHistoryApis}
          historyRows={modifyHistory}
          historyLoading={historyLoading}
          fetchReason={fetchModifyReasons}
          modifyOptions={modifyReasons}
          handleModifyChange={(data) => handleModifyChange(data)}
        />

        <DmManageAttachment
          open={manageAttachmentOpen}
          onClose={handleCloseManageAttachment}
          attachmentRules={employeeData?.masterData?.manageAttachment}
          config={config}
          subCode={employeeData.subCode}
          sno={employeeData.sno}
          title="Manage Attachments"
          mode="edit"
          getApi={getAllAttachments}
          saveApi={saveUploadedAttachment}
          deleteApi={deleteAttachment}
          viewApi={viewImage}
          remarkApi={giveRemark}
        />

        <DmUserModal
          open={userModalOpen}
          onClose={() => setUserModalOpen(false)}
          employeeData={employeeData}
          config={config}
          userRoleApi={getUserRole}
          userAvailableApi={checkUserAvailability}
          onSave={handleCreateUser}
          onCancel={() => setUserModalOpen(false)}
          uName={employeeData?.loginUserName}
        />
      </ThemeProvider>
    </>
  );
};

export default EmployeeMaster;
