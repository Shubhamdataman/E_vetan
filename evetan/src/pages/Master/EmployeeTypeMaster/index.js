import React, { useCallback, useEffect, useState } from 'react';
import {
  Box,
  CircularProgress,
  Container,
  CssBaseline,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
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
} from '@dataman-erp/shared';
import { useAuthContext, findMenuItem } from '@dataman-erp/shared-ts';
import { MODES } from '../../../components/ENUMS/index';

import CryptoJS from 'crypto-js';

import { theme } from '../EmployeeMaster/utils';
import {
  getAllEmployeeTypeMaster,
  deleteEmployeeTypeMaster,
  saveEmployeeTypeMaster,
  getEmployeeTypeMaster,
  getModifyHistoryApi,
  getModifyReasonsApi,
} from '../../../services/EmployeeTypeMasterApis';
import SectionHeader from '../LeaveEntry/SectionHeader';
import { getLeaveStructure } from '../../../services/EmployeeTypeApis';
import CommonSkelton from './CommonSkelton';
import { useLocation } from 'react-router-dom';
import { useEmployeeTypeContext } from '@dataman-erp/contexts';

const EmployeeTypeMaster = () => {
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
  const { formData, setFormData } = useEmployeeTypeContext();
  const [content, setContent] = useState('');
  const isMobile = useMediaQuery('(max-width:600px)');

  const [formErrors, setFormErrors] = useState({});
  const validateForm = (data) => {
    const errors = {};

    if (!data.name) errors.name = 'Employee Type is required.';
    // if (!data.manualCode) errors.manualCode = 'Manual Code is required.';
    // if (!data.printSerialNo)
    //   errors.printSerialNo = 'print Serial No. is required.';
    if (!data.isActive) errors.isActive = 'Active is required.';

    return errors;
  };
  const [openConfirmationModal, setOpenConfirmationModal] = useState(false);
  const [isSearchModalOpen, setIsSearchModalOpen] = useState(false);
  const [selectedRow, setSelectedRow] = useState('');
  const [historyRows, setHistoryRows] = useState([]);
  const [modifyOptions, setModifyOptions] = useState([]);
  const [historyLoading, setHistoryLoading] = useState(false);
  const [leaveLoading, setLeaveLoading] = useState(true);

  const [leaveData, setLeaveData] = useState([]);
  console.log('Leave-Data', formData, leaveData);

  const [mode, setMode] = useState(MODES.BROWSE);
  const isDisabled = mode === MODES.BROWSE;
  const hasData = !!selectedRow;

  const handleSelectedOrders = (selectedRows) => {
    setSelectedRow(selectedRows.emptypecode);
  };

  const getdata = async (selectedRow) => {
    try {
      const config = {
        headers: {
          // authKey: authData?.loginResponse?.authKey,
          Authorization: token,
        },
      };
      const response = await getEmployeeTypeMaster(selectedRow, config);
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
        name: response?.data?.data?.name,
        printSerialNo: response?.data?.data?.printSerialNo,
        isActive: response?.data?.data?.isActive,
        preparedInfo: response?.data?.data?.preparedInfo,
        modifiedInfo: response?.data?.data?.modifiedInfo,
      });
      setLeaveData(
        (response?.data?.data?.leaveStructure || []).map((item) => ({
          ...item,
          leaveCount:
            item.leaveCount !== null && item.leaveCount !== ''
              ? Number(item.leaveCount)
              : null,
        }))
      );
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
      const response = await getAllEmployeeTypeMaster(payload, config);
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
  const activeOptions = [
    { label: 'Yes', value: '1' },
    { label: 'No', value: '0' },
  ];
  const searchColumns = [
    { field: 'emptypename', headerName: 'Employee Type', flex: 1.5 },
    { field: 'printserialno', headerName: 'Print Serial No.', flex: 1 },
    // { field: 'isactive', headerName: 'Active', flex: 1 },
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
          code: selectedRow,
          name: formData?.name,
          printSerialNo: formData?.printSerialNo,
          isActive: formData?.isActive,
          preparedInfo: null,
          modifiedInfo: null,
          leaveStructure: (leaveData || [])
            .filter(
              (item) =>
                item.leaveCount !== null &&
                item.leaveCount !== '' &&
                !isNaN(item.leaveCount)
            )
            .map((item) => ({
              leaveNatureCode: item.leaveNatureCode,
              leaveNatureName: item.leaveNatureName,
              leaveManualCode: item.leaveManualCode,
              leaveCount: item.leaveCount,
            })),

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
        const res = await saveEmployeeTypeMaster(payload, config);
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
      const res = await deleteEmployeeTypeMaster(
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
      const res = await saveEmployeeTypeMaster(
        {
          code: selectedRow,
          name: formData?.name,
          printSerialNo: formData?.printSerialNo,
          isActive: formData?.isActive,
          preparedInfo: null,
          modifiedInfo: null,
          leaveStructure: (leaveData || [])
            .filter(
              (item) =>
                item.leaveCount !== null &&
                item.leaveCount !== '' &&
                !isNaN(item.leaveCount)
            )
            .map((item) => ({
              leaveNatureCode: item.leaveNatureCode,
              leaveNatureName: item.leaveNatureName,
              leaveManualCode: item.leaveManualCode,
              leaveCount: item.leaveCount,
            })),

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
    console.log('Reset called');

    setFormData({
      name: '',
      printSerialNo: '',
      isActive: '1',
      preparedInfo: '',
      modifiedInfo: '',
    });

    setFormErrors({});
    setSelectedRow('');

    // 🔥 IMPORTANT: reset table also
    fetchData(); // ⬅️ leave structure reset
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };
  const handleAutoChange = (name, value) => {
    setFormData({ ...formData, [name]: value?.value || '' });
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };

  // const handleChange1 = (index, value) => {
  //   if (!/^\d*\.?\d{0,1}$/.test(value)) return;

  //   const updated = [...leaveData];
  //   updated[index].count = value;
  //   setLeaveData(updated);
  // };
  const handleChange1 = (index, value) => {
    // user clears input → null
    if (value === '') {
      updateValue(index, null);
      return;
    }

    // only numbers allowed
    if (!/^\d+$/.test(value)) return;

    const numericValue = Number(value);

    // max 365
    if (numericValue > 365) return;

    updateValue(index, numericValue);
  };

  const updateValue = (index, value) => {
    setLeaveData((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, leaveCount: value } : item
      )
    );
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
          // setOpenCancelModal(true);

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
            // setOpenCancelModal(true);
            // setContent('Update the record.');
            // setOpenConfirmationModal(true);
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

  const totalLeaves = leaveData.reduce(
    (sum, item) => sum + (item.leaveCount ?? 0),
    0
  );

  const fetchData = async () => {
    try {
      setLeaveLoading(true);
      const res = await getLeaveStructure({
        headers: { Authorization: token },
      });
      console.log('dataaaa', res?.data);
      // setLeaveData(res?.data || []);

      setLeaveData(
        (res?.data || []).map((item) => ({
          ...item,
          leaveCount:
            item.leaveCount !== null && item.leaveCount !== ''
              ? Number(item.leaveCount)
              : null,
        }))
      );
    } catch {
      setLeaveData([]);
    } finally {
      setLeaveLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1, backgroundColor: '#ECF0F1', minHeight: '100vh' }}>
        <DmTopBar
          title="Employee Type Master"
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
                <SectionHeader title="Employee Type Details" />
                <Grid container spacing={2} alignItems="center">
                  <Grid item xs={12} sm={6} md={4}>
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
                      label="Employee Type"
                      required
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
                    <DmTextfield
                      name="printSerialNo"
                      value={formData.printSerialNo}
                      onChange={handleChange}
                      disabled={isDisabled}
                      error={!!formErrors.printSerialNo}
                      // helperText={formErrors.printSerialNo}
                      variantMode="outlined"
                      fullWidth
                      size="small"
                      label="Print Sequence No."
                      inputProps={{ maxLength: 5 }}
                    />
                  </Grid>

                  <Grid item xs={12} sm={6} md={4}>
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
                          helperText={formErrors.isActive}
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
              <Paper
                elevation={1}
                sx={{
                  p: 2,
                  mt: 1.5,
                  borderRadius: 2,
                  // border: '1px solid #d0d7de',
                  backgroundColor: '#f9fbfc',
                  border: '1px solid #b0bec5',
                  elevation: 3,
                }}
              >
                <SectionHeader title="Leave Structure Details" />
                <Box sx={{ position: 'relative', minHeight: 200 }}>
                  {/* ================= LEAVE STRUCTURE ================= */}
                  {leaveLoading ? (
                    <CommonSkelton />
                  ) : (
                    <Box>
                      {isMobile ? (
                        <>
                          {/* 📱 MOBILE CARD VIEW */}
                          <Grid container spacing={1}>
                            {leaveData.map((row, index) => (
                              <Grid item xs={12} key={row.leaveNatureCode}>
                                <Paper
                                  elevation={4}
                                  sx={{
                                    p: 2,
                                    borderRadius: 3,
                                    border: '1px solid #b0bec5',
                                    background:
                                      'linear-gradient(145deg, #ffffff, #f1f5f9)',
                                  }}
                                >
                                  {/* 🔹 Header */}
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      justifyContent: 'space-between',
                                      alignItems: 'center',
                                      mb: 1.5,
                                    }}
                                  >
                                    <Box>
                                      <Typography
                                        fontWeight={700}
                                        fontSize={15}
                                      >
                                        {row.leaveNatureName}
                                      </Typography>
                                      <Typography
                                        variant="caption"
                                        sx={{ color: 'text.secondary' }}
                                      >
                                        Code: {row.leaveManualCode}
                                      </Typography>
                                    </Box>

                                    <Box
                                      sx={{
                                        px: 1.2,
                                        py: 0.4,
                                        borderRadius: 2,
                                        fontSize: 12,
                                        fontWeight: 600,
                                        backgroundColor: '#e3f2fd',
                                        color: '#1565c0',
                                      }}
                                    >
                                      Annual
                                    </Box>
                                  </Box>

                                  {/* 🔹 Input Section */}
                                  <Box
                                    sx={{
                                      display: 'flex',
                                      alignItems: 'center',
                                      gap: 1.5,
                                    }}
                                  >
                                    <Box sx={{ flexGrow: 1 }}>
                                      <Typography
                                        variant="caption"
                                        sx={{ color: 'text.secondary' }}
                                      >
                                        Allowed Days
                                      </Typography>
                                      <TextField
                                        value={row.leaveCount ?? ''}
                                        onChange={(e) =>
                                          handleChange1(index, e.target.value)
                                        }
                                        disabled={isDisabled}
                                        size="small"
                                        fullWidth
                                        error={row.leaveCount > 365}
                                        helperText={
                                          row.leaveCount > 365
                                            ? 'Max allowed 365 days'
                                            : ' '
                                        }
                                        inputProps={{
                                          min: 0,
                                          max: 365,
                                          inputMode: 'numeric',
                                          maxLength: 3,
                                          style: {
                                            textAlign: 'center',
                                            fontWeight: 600,
                                            fontSize: 16,
                                          },
                                          placeholder: '0',
                                        }}
                                      />
                                    </Box>
                                  </Box>
                                </Paper>
                              </Grid>
                            ))}
                          </Grid>
                          {/* 📱 MOBILE TOTAL SUMMARY */}
                          <Paper
                            elevation={3}
                            sx={{
                              mt: 1.5,
                              p: 1.5,
                              borderRadius: 2,
                              backgroundColor: '#e3f2fd',
                              display: 'flex',
                              justifyContent: 'space-between',
                              fontWeight: 700,
                            }}
                          >
                            <Typography>Total Leaves</Typography>
                            <Typography
                            // sx={{
                            //   color:
                            //     totalLeaves > 365 ? 'error.main' : 'inherit',
                            // }}
                            >
                              {totalLeaves}
                            </Typography>
                          </Paper>
                        </>
                      ) : (
                        <>
                          {/* 🖥️ DESKTOP TABLE VIEW */}
                          <TableContainer component={Paper} elevation={3}>
                            <Table size="small">
                              <TableHead>
                                <TableRow sx={{ backgroundColor: '#f1f5f9' }}>
                                  <TableCell sx={{ fontWeight: 600 }}>
                                    Leave Nature
                                  </TableCell>
                                  <TableCell sx={{ fontWeight: 600 }}>
                                    Manual Code
                                  </TableCell>
                                  <TableCell sx={{ fontWeight: 600 }}>
                                    Leave Count
                                  </TableCell>
                                </TableRow>
                              </TableHead>

                              <TableBody>
                                {leaveData.map((row, index) => (
                                  <TableRow key={row.leaveNatureCode}>
                                    <TableCell>{row.leaveNatureName}</TableCell>
                                    <TableCell>{row.leaveManualCode}</TableCell>
                                    <TableCell sx={{ width: 150 }}>
                                      <TextField
                                        value={row.leaveCount ?? ''}
                                        onChange={(e) =>
                                          handleChange1(index, e.target.value)
                                        }
                                        disabled={isDisabled}
                                        size="small"
                                        fullWidth
                                        inputProps={{
                                          min: 0,
                                          max: 365,
                                          step: 1,
                                          maxLength: 3,
                                          inputMode: 'numeric',
                                          style: { textAlign: 'center' },
                                          placeholder: '0',
                                        }}
                                      />
                                    </TableCell>
                                  </TableRow>
                                ))}
                                <TableRow
                                  sx={{
                                    backgroundColor: '#f1f5f9',
                                    borderTop: '2px solid #90a4ae',
                                  }}
                                >
                                  <TableCell
                                    colSpan={2}
                                    sx={{ fontWeight: 650 }}
                                  >
                                    TOTAL LEAVES
                                  </TableCell>
                                  <TableCell
                                    sx={{
                                      fontWeight: 700,
                                      textAlign: 'center',
                                    }}
                                  >
                                    {totalLeaves}
                                  </TableCell>
                                </TableRow>
                              </TableBody>
                            </Table>
                          </TableContainer>
                        </>
                      )}
                    </Box>
                  )}
                </Box>
              </Paper>
              <Box
                sx={{
                  mt: 1.5,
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
        modalTitle={'Employee Type Master'}
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        specificColumn={'emptypename'}
        sortfield={'emptypename'}
        headerName={'Employee Type'}
        selectLinkedUserClick={handleSelectedOrders}
        isMobile={isMobile}
        isSelect={false}
        fetchRows={fetchRows}
        getRowId={(row) => row.emptypecode}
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

export default EmployeeTypeMaster;
