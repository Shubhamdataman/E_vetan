import {
  Container,
  CssBaseline,
  Grid,
  LinearProgress,
  Paper,
  ThemeProvider,
} from '@mui/material';
import { theme } from '../utils';
import {
  convertDateToUnixTimestamp,
  DmBox,
  DmConfirmationModal,
  DmMultiHelp,
  DmTopBar,
  findMenuItem,
  showToast,
  useAuthContext,
} from '@dataman-erp/shared-ts';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import { ModeType, MODES } from '../../../components/ENUMS-TS/index';
import { useCallback, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useDmContext } from '@dataman-erp/shared';
import { YesNoOption } from '../../../components/utils-ts/common';
import {
  getDepartment,
  getLeaveYearEndDate,
  PaginatedRequest,
  processRecord,
} from '../../../services/LeaveYearEndProcessingApis/index';
import dayjs from 'dayjs';

const LeaveYearEndProcessing = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;
  const controlPermission = permissionObj?.controlPermission || [];
  const [formData, setFormData] = useState({
    leaveYearEndDate: '',
    department: { name: '', code: '' },
  });
  //   const dispatch = useDispatch();
  const { token } = useAuthContext();
  const config = {
    headers: {
      Authorization: token || '',
    },
  };
  const [mode, setMode] = useState<ModeType>(MODES.BROWSE);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [hasData, setHasData] = useState<boolean>(false);
  const [openCloseModal, setOpenCloseModal] = useState(false);
  const [content, setContent] = useState('');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [isDisabled, setIsDisabled] = useState<boolean>(true);
  const departmentColumns = [{ field: 'name', headerName: 'Name', width: 120 }];
  const [departmentSearchResults, setDepartmentSearchResults] = useState<
    YesNoOption[]
  >([]);
  const [selectedDepartment, setSelectedDepartment] =
    useState<YesNoOption | null>(null);
  const handleAction = (action: string) => {
    // console.log('Action from TopBar:', action);
    switch (action) {
      case 'Add':
        setMode(MODES.ADD);
        setIsDisabled(false);
        fetchLeaveYearEndDate();
        break;
      case 'Save':
        // Implement save logic here
        // console.log(
        //   'Processing record with selected department:',
        //   selectedDepartment
        // );
        setContent('process the record');
        setOpenCloseModal(true);
        break;
      case 'Cancel':
        setMode(MODES.BROWSE);
        setIsDisabled(true);
        setFormData({
          leaveYearEndDate: '',
          department: { name: '', code: '' },
        });
        // setOpenCloseModal(true);
        break;
      default:
        break;
    }
  };

  const handleSave = async () => {
    // Implement the logic to save the record
    // console.log('Saving record with data:', formData);
    const queryParams = {
      departmentCode:
        formData.department !== null ? String(formData.department.code) : '',
      leaveYearEndDate: formData.leaveYearEndDate,
    };
    setIsLoading(true);
    try {
      const response = await processRecord(queryParams, config);
      // console.log('Record processed successfully:', response);
      if (typeof response === 'object' && response?.status === 'success') {
        showToast('success', 'Record processed successfully');
        setFormData({
          ...formData,
          department: { name: '', code: '' },
        });
      }
      if (typeof response === 'object' && response?.status === 'fail') {
        const errorMessage = Array.isArray(response.error)
          ? response.error[0]?.description
          : response.error;
        errorMessage &&
          showToast('error', errorMessage || 'Failed to process the record');
        setFormData({
          ...formData,
          department: { name: '', code: '' },
        });
      }
    } catch (error) {
      console.error('Failed to save record:', error);
    } finally {
      setIsLoading(false);
    }
    // Call the API to save the record
  };
  const fetchLeaveYearEndDate = async () => {
    // Simulate API call to fetch leave year end date
    setIsLoading(true);

    try {
      const response = await getLeaveYearEndDate(config);
      // console.log('getLeaveYearEndDate response:', response);
      setFormData((prev) => ({
        ...prev,
        leaveYearEndDate: response as unknown as string, // Cast to string for simplicity
      }));
    } catch (error) {
      console.error('Failed to fetch leave year end date:', error);
    } finally {
      setIsLoading(false);
    }
  };
  const handleDepartmentChange = (value: string | YesNoOption) => {
    // console.log('Selected Department:', value);
    if (typeof value === 'object' && value !== null) {
      // console.log('iffff');
      setSelectedDepartment(value);
      setFormData((prev) => ({
        ...prev,
        department: { name: value.name, code: String(value.code) },
      }));
    } else {
      // console.log('elsee');
      setSelectedDepartment(null);
      setFormData((prev) => ({
        ...prev,
        department: { name: String(value), code: '' },
      }));
      return;
    }
  };

  const fetchDepartmentRows = useCallback(
    async (page: number, pageSize: number, field: string | null) => {
      if (!field) {
        return {
          data: [],
          isLast: true,
        };
      }

      const payload: PaginatedRequest = {
        page: page.toString(),
        size: pageSize.toString(),
        filters: [
          {
            field: field,
            operator: 'beginswith',
            value: formData.department?.name ?? '',
            dataType: 'String',
          },
        ],
        sort: [
          {
            field: field,
            order: 'desc',
          },
        ],
      };

      try {
        const response = await getDepartment(payload, config);
        const data = Array.isArray(response) ? response : response?.data || [];
        //   const total = response.totalCount || 0;
        // Update Redux state
        //   dispatch(setDepartmentSearchResults(data as any));
        //   dispatch(setTotalDepartments(total));

        return {
          data: data as YesNoOption[],
          isLast: data.length < pageSize,
        };
      } catch (error) {
        console.error('Failed to fetch departments:', error);
        return {
          data: [],
          isLast: true,
        };
      }
    },
    [formData?.department?.name]
  );

  const handleCloseModal = async (state: boolean) => {
    if (state === false) {
      setOpenCloseModal(false);
    } else {
      if (content === 'process the record') {
        await handleSave();
      }
      // if (content === 'You want to close.') {
      // handleClose();
      // }
      setOpenCloseModal(false);
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DmBox
        sx={{ flexGrow: 1, backgroundColor: '#f5f7fa', minHeight: '100vh' }}
      >
        {isLoading && (
          <LinearProgress
            sx={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 9999,
            }}
          />
        )}

        <DmTopBar
          title="Leave Year End Processing"
          mode={mode as ModeType}
          onAction={handleAction}
          onSearchClick={() => setIsSearchModalOpen(true)}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={'A'}
          controlPermission={controlPermission}
          saveButtonLabel="Process"
        />
        <Container maxWidth="lg" sx={{ mt: 3, pb: 4 }}>
          <Paper
            elevation={3}
            sx={{
              borderRadius: 3,
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
              height: '80vh',
            }}
          >
            <DmBox sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Grid container spacing={3}>
                  <Grid item xs={12} md={3}>
                    <DatePicker
                      label="Leave Year End Date"
                      value={
                        formData.leaveYearEndDate
                          ? dayjs(formData.leaveYearEndDate)
                          : null
                      }
                      disabled={true}
                      format="DD-MMM-YYYY"
                      slotProps={{
                        textField: {
                          size: 'small',
                          fullWidth: true,
                          variant: 'outlined',
                          required: true,
                        },
                      }}
                    />
                  </Grid>

                  <Grid item xs={12} md={3}>
                    <DmMultiHelp<YesNoOption>
                      value={formData.department?.name || ''}
                      setValue={handleDepartmentChange}
                      label="Department"
                      required
                      columns={departmentColumns}
                      rows={departmentSearchResults}
                      setRows={(rows) => {
                        // console.log('rows', rows);
                        setDepartmentSearchResults(rows);
                        //   dispatch(
                        //     setDepartmentSearchResults(rows as YesNoOption[])
                        //   );
                      }}
                      setSelectedRow={handleDepartmentChange}
                      fetchRows={fetchDepartmentRows}
                      pageSize={6}
                      disabled={isDisabled}
                      // error={!!validationErrors.employee}
                      //   helperText={validationErrors.department}
                      idField="code"
                      displayField="name"
                    />
                  </Grid>
                </Grid>
              </LocalizationProvider>
            </DmBox>
          </Paper>
        </Container>
      </DmBox>

      <DmConfirmationModal
        state={content}
        openCloseModal={openCloseModal}
        handleCloseModal={handleCloseModal}
      />
    </ThemeProvider>
  );
};

export default LeaveYearEndProcessing;
