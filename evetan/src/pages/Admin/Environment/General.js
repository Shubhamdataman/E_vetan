import React, { useState } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import { DmTextfield, DmAutocomplete, decryptData } from '@dataman-erp/shared';
import { DmBox, useAuthContext } from '@dataman-erp/shared-ts';
import CryptoJS from 'crypto-js';
import SectionHeader from '../../Master/LeaveEntry/SectionHeader';

import { activeOptions } from '../../../components/ENUMS';
import { useEnvironmentContext } from '@dataman-erp/contexts';

import ReusableRemarks from './Remarks';
const General = ({ isDisabled }) => {
  const { token, authData, setAuthData } = useAuthContext();
  const secretKey = authData?.loginResponse?.secretKey?.encoded
    ? CryptoJS.enc.Base64.parse(authData.loginResponse.secretKey.encoded)
    : null;

  const { formData, setFormData, formErrors, setFormErrors } =
    useEnvironmentContext();

  const handleAutoChange = (name, value) => {
    setFormData({ ...formData, [name]: value?.value || '' });
    setFormErrors((prev) => ({ ...prev, [name]: '' }));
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
          <Grid item xs={12} sm={6}>
            <ReusableRemarks
              label="Document Header"
              value={formData.documentheader}
              maxLength={250}
              onChange={(e) =>
                setFormData({ ...formData, documentheader: e.target.value })
              }
              disabled={isDisabled}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <ReusableRemarks
              label="Document Footer"
              value={formData.documentfooter}
              maxLength={250}
              onChange={(e) =>
                setFormData({ ...formData, documentfooter: e.target.value })
              }
              disabled={isDisabled}
            />
          </Grid>
          {/* help */}
          <Grid item xs={12} sm={3}>
            <DmAutocomplete
              options={activeOptions}
              value={
                activeOptions.find(
                  (opt) =>
                    String(opt.value) === String(formData.ismanualattendance)
                ) || null
              }
              onChange={(event, value) =>
                handleAutoChange('ismanualattendance', value)
              }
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
                  label="Is Manual Attendance"
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <DmAutocomplete
              options={activeOptions}
              value={
                activeOptions.find(
                  (opt) =>
                    String(opt.value) === String(formData.isdailyattendance)
                ) || null
              }
              onChange={(event, value) =>
                handleAutoChange('isdailyattendance', value)
              }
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
                  label="Is Daily Attendance"
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <DmAutocomplete
              options={activeOptions}
              value={
                activeOptions.find(
                  (opt) =>
                    String(opt.value) === String(formData.ispresentonrestday)
                ) || null
              }
              onChange={(event, value) =>
                handleAutoChange('ispresentonrestday', value)
              }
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
                  label="Is Present on Rest Day"
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <DmAutocomplete
              options={activeOptions}
              value={
                activeOptions.find(
                  (opt) =>
                    String(opt.value) === String(formData.ispresentonholiday)
                ) || null
              }
              onChange={(event, value) =>
                handleAutoChange('ispresentonholiday', value)
              }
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
                  label="Is Present on Holiday"
                />
              )}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <DmAutocomplete
              options={activeOptions}
              value={
                activeOptions.find(
                  (opt) => String(opt.value) === String(formData.ismannualot)
                ) || null
              }
              onChange={(event, value) =>
                handleAutoChange('ismannualot', value)
              }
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
                  label="Is Manual OT"
                />
              )}
            />
          </Grid>
          {/* minutes */}
          <Grid item xs={12} sm={2.25}>
            <DmTextfield
              type="text"
              name="inearlyminutes"
              label="In Early Minutes"
              value={formData.inearlyminutes}
              onChange={(e) => {
                const value = e.target.value;

                // Allow only numbers
                if (/^\d*$/.test(value)) {
                  setFormData({
                    ...formData,
                    inearlyminutes: value,
                  });
                }
              }}
              inputProps={{ maxLength: 3 }}
            />
          </Grid>
          <Grid item xs={12} sm={2.25}>
            <DmTextfield
              type="text"
              name="inlateminutes"
              label="In Late Minutes"
              value={formData.inlateminutes}
              onChange={(e) => {
                const value = e.target.value;

                // Allow only numbers
                if (/^\d*$/.test(value)) {
                  setFormData({
                    ...formData,
                    inlateminutes: value,
                  });
                }
              }}
              inputProps={{ maxLength: 3 }}
            />
          </Grid>
          <Grid item xs={12} sm={2.25}>
            <DmTextfield
              type="text"
              name="outearlyminutes"
              label="Out Early Minutes"
              value={formData.outearlyminutes}
              onChange={(e) => {
                const value = e.target.value;

                // Allow only numbers
                if (/^\d*$/.test(value)) {
                  setFormData({
                    ...formData,
                    outearlyminutes: value,
                  });
                }
              }}
              inputProps={{ maxLength: 3 }}
            />
          </Grid>
          <Grid item xs={12} sm={2.25}>
            <DmTextfield
              type="text"
              name="maxothours"
              label="Maximum OT Hours"
              value={formData.maxothours}
              onChange={(e) => {
                const value = e.target.value;

                setFormData({
                  ...formData,
                  maxothours: value,
                });
              }}
              inputProps={{ maxLength: 5 }}
            />
          </Grid>
          <Grid item xs={12} sm={3}>
            <DmTextfield
              type="text"
              name="othoursequalsmaxot"
              label="OT Hours Equals Max OT"
              value={formData.othoursequalsmaxot}
              onChange={(e) => {
                const value = e.target.value;

                // Allow only numbers

                setFormData({
                  ...formData,
                  othoursequalsmaxot: value,
                });
              }}
              inputProps={{ maxLength: 5 }}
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
