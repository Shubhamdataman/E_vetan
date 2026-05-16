import React, { useState } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import { DmTextfield, DmAutocomplete, decryptData } from '@dataman-erp/shared';
import { DmBox, useAuthContext } from '@dataman-erp/shared-ts';
import CryptoJS from 'crypto-js';
import SectionHeader from '../../Master/LeaveEntry/SectionHeader';
import {
  getDepartmentGeneral,
  getEmployeeGeneral,
} from '../../../services/EnviroSettingCompanyApis';

import { leaveYearOptions, activeOptions } from '../../../components/ENUMS';
import { useEnviroSettingCompanyContext } from '@dataman-erp/contexts';
const General = ({ isDisabled }) => {
  const { token, authData, setAuthData } = useAuthContext();
  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;

  const { formData, setFormData, formErrors, setFormErrors } =
    useEnviroSettingCompanyContext();

  // console.log('FormData->', formErrors);

  const [departmentData, setDepartmentData] = useState([]);
  // console.log('DD', departmentData);
  const [employeeData, setEmployeeData] = useState([]);
  const fetchDepartment = async () => {
    try {
      const res = await getDepartmentGeneral({
        headers: { Authorization: token },
      });
      const decryptedData = decryptData(res?.data?.data, secretKey);
      // console.log('res', decryptedData);
      setDepartmentData(decryptedData || []);
    } catch {
      setDepartmentData([]);
    }
  };
  const fetchEmployee = async () => {
    try {
      const res = await getEmployeeGeneral({
        headers: { Authorization: token },
      });
      // console.log('res', res);
      const decryptedData = decryptData(res?.data?.data, secretKey);
      setEmployeeData(decryptedData || []);
    } catch {
      setEmployeeData([]);
    }
  };
  const handleAutoChange = (name, value) => {
    setFormData({ ...formData, [name]: value?.value || '' });
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
  };
  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };
  const handleAutocompleteChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    setFormErrors((prev) => {
      const newErrors = { ...prev };

      if (value) {
        delete newErrors[field]; // remove error
      }

      return newErrors;
    });
  };
  return (
    <DmBox>
      <Paper
        elevation={0}
        sx={{
          p: { xs: 2, sm: 3 },
          borderRadius: 2,
          border: '1px solid #E0E0E0',
          backgroundColor: '#FAFBFC',
        }}
      >
        {/* Section Title */}
        <SectionHeader title="General Information" />
        {/* Form Grid */}
        <Grid container spacing={2}>
          <Grid item xs={12} sm={4}>
            <DmAutocomplete
              options={departmentData || []}
              size="small"
              onOpen={fetchDepartment}
              getOptionLabel={(option) => option.name}
              value={formData?.AGDepartment}
              onChange={(event, newValue) => {
                const value = newValue || null;
                handleAutocompleteChange('AGDepartment', value);
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  required
                  error={!!formErrors.AGDepartment}
                  label="A/c Group Department"
                  disabled={isDisabled}
                  sx={{
                    // bgcolor: '#fff',
                    borderRadius: '10px',
                  }}
                />
              )}
            />
            {/* <DmAutocomplete
              options={departmentData || []}
              getOptionLabel={(option) => option.name}
              onOpen={fetchDepartment}
              value={
                (departmentData || []).find(
                  (item) =>
                    String(item?.code) === String(formData?.AGDepartment?.code)
                ) || null
              }
              onChange={(event, newValue) => {
                const newFormData = {
                  ...formData,
                  AGDepartment: newValue,
                };
                setFormData(newFormData);
              }}
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // error={!!formErrors.reason}
                  // helperText={formErrors.reason}
                  label="A/c Group Department"
                  disabled={isDisabled}
                  sx={{
                    // bgcolor: '#fff',
                    borderRadius: '10px',
                  }}
                />
              )}
            /> */}
          </Grid>
          <Grid item xs={12} sm={4}>
            <DmAutocomplete
              required
              options={employeeData || []}
              size="small"
              onOpen={fetchEmployee}
              getOptionLabel={(option) => option.name}
              value={formData?.AGEmployee}
              onChange={(event, newValue) => {
                const value = newValue || null;
                handleAutocompleteChange('AGEmployee', value);
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  required
                  error={!!formErrors.AGEmployee}
                  label="A/c Group Employee"
                  disabled={isDisabled}
                  sx={{
                    // bgcolor: '#fff',
                    borderRadius: '10px',
                  }}
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <DmAutocomplete
              options={activeOptions}
              value={
                activeOptions.find(
                  (opt) => String(opt.value) === String(formData.active)
                ) || null
              }
              onChange={(event, value) => handleAutoChange('active', value)}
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
                  // error={!!formErrors.active}
                  // helperText={formErrors.active}
                  disabled={isDisabled}
                  variantMode="outlined"
                  fullWidth
                  size="small"
                  label="Leave/OT Month-wise"
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <DmTextfield
              name="statutoryMonthDays"
              value={formData.statutoryMonthDays}
              onChange={handleChange}
              disabled={isDisabled}
              // error={!!formErrors.name}
              inputProps={{ maxLength: 2 }}
              variantMode="outlined"
              fullWidth
              size="small"
              label="Statutory Working Days"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <DmAutocomplete
              options={leaveYearOptions}
              value={
                leaveYearOptions.find(
                  (opt) => String(opt.value) === String(formData.leaveYear)
                ) || null
              }
              onChange={(event, value) => handleAutoChange('leaveYear', value)}
              fullWidth
              getOptionLabel={(option) => option?.label || ''}
              isOptionEqualToValue={(option, value) =>
                option.value === value.value
              }
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // error={!!formErrors.active}
                  // helperText={formErrors.active}
                  disabled={isDisabled}
                  variantMode="outlined"
                  fullWidth
                  size="small"
                  label="Leave Year Type"
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <DmTextfield
              name="seniorCitizenAge"
              value={formData.seniorCitizenAge}
              onChange={handleChange}
              disabled={isDisabled}
              // error={!!formErrors.name}
              inputProps={{ maxLength: 2 }}
              variantMode="outlined"
              fullWidth
              size="small"
              label="Senior Citizen Age"
            />
          </Grid>
          <Grid item xs={12} sm={2}>
            <DmTextfield
              label="Shift Hours"
              name="shiftHours"
              type="text"
              value={formData.shiftHours}
              disabled={isDisabled}
              onChange={(e) => {
                const value = e.target.value;

                // allow only 5 digits + optional decimal
                if (/^\d{0,3}(\.\d{0,2})?$/.test(value)) {
                  handleChange(e);
                }
              }}
              inputProps={{ maxLength: 5 }}
              variantMode="outlined"
              fullWidth
              size="small"
            />
          </Grid>
        </Grid>
      </Paper>
      <Box
        sx={{
          mt: 1,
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
    </DmBox>
  );
};

export default General;
