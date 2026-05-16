import React, { useState } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import { DmTextfield } from '@dataman-erp/shared';
import { DmBox, useAuthContext } from '@dataman-erp/shared-ts';
import SectionHeader from '../../Master/LeaveEntry/SectionHeader';

import { useEnviroSettingCompanyContext } from '@dataman-erp/contexts';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import dayjs from 'dayjs';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
const EsiPf = ({ isDisabled }) => {
  const { token } = useAuthContext();
  const { formData, setFormData, formErrors, setFormErrors } =
    useEnviroSettingCompanyContext();

  // console.log('FormData->', formData);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
  };
  const handleDateChange = (name, value) => {
    setFormData((prev) => ({
      ...prev,
      [name]: value ? value.format('YYYY-MM-DD') : null,
    }));
  };

  return (
    <DmBox>
      <LocalizationProvider dateAdapter={AdapterDayjs}>
        <Paper
          elevation={0}
          sx={{
            p: { xs: 2, sm: 3 },
            borderRadius: 2,
            border: '1px solid #E0E0E0',
            backgroundColor: '#FAFBFC',
          }}
        >
          <SectionHeader title="PF Configuration" />

          <Grid container spacing={2} sx={{ mb: 3 }}>
            <Grid item xs={12} sm={3}>
              <DmTextfield
                label="PF Basic Limit"
                name="pfbasic"
                value={formData.pfbasic}
                disabled={isDisabled}
                type="number"
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <DmTextfield
                label="Employee PF %"
                name="pfemployeeper"
                value={formData.pfemployeeper}
                type="number"
                disabled={isDisabled}
                onChange={handleChange}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <DmTextfield
                label="Employer PF %"
                name="pfemployerper"
                value={formData.pfemployerper}
                type="number"
                onChange={handleChange}
                disabled={isDisabled}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={3}>
              <DmTextfield
                label="Employer Pension %"
                name="epsemployerper"
                value={formData.epsemployerper}
                type="number"
                onChange={handleChange}
                disabled={isDisabled}
                fullWidth
                size="small"
              />
            </Grid>
          </Grid>

          <SectionHeader title="ESI Configuration" />

          <Grid container spacing={2}>
            <Grid item xs={12} sm={4}>
              <DmTextfield
                label="ESI Salary Limit"
                name="esipay"
                type="number"
                value={formData.esipay}
                onChange={handleChange}
                disabled={isDisabled}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <DmTextfield
                label="Employee ESI %"
                name="esiemployeeper"
                type="number"
                value={formData.esiemployeeper}
                onChange={handleChange}
                disabled={isDisabled}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <DmTextfield
                label="Employer ESI %"
                name="esiemployerper"
                type="number"
                value={formData.esiemployerper}
                onChange={handleChange}
                disabled={isDisabled}
                fullWidth
                size="small"
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <DatePicker
                label="ESI Apply Date"
                value={
                  formData.esiapplydate ? dayjs(formData.esiapplydate) : null
                }
                name="esiapplydate"
                disabled={isDisabled}
                onChange={(newValue) =>
                  handleDateChange('esiapplydate', newValue)
                }
                format="DD-MMM-YYYY"
                slotProps={{
                  textField: {
                    size: 'small',
                    fullWidth: true,
                    variant: 'outlined',
                    // error: !!formErrors.fromDate,
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <DatePicker
                label="Contribution Period From"
                value={
                  formData.esicontributionperiod1
                    ? dayjs(formData.esicontributionperiod1)
                    : null
                }
                name="esicontributionperiod1"
                disabled={isDisabled}
                onChange={(newValue) =>
                  handleDateChange('esicontributionperiod1', newValue)
                }
                format="DD-MMM-YYYY"
                slotProps={{
                  textField: {
                    size: 'small',
                    fullWidth: true,
                    variant: 'outlined',
                    // error: !!formErrors.fromDate,
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={4}>
              <DatePicker
                label="Contribution Period To"
                value={
                  formData.esicontributionperiod2
                    ? dayjs(formData.esicontributionperiod2)
                    : null
                }
                name="esicontributionperiod2"
                disabled={isDisabled}
                onChange={(newValue) =>
                  handleDateChange('esicontributionperiod2', newValue)
                }
                format="DD-MMM-YYYY"
                slotProps={{
                  textField: {
                    size: 'small',
                    fullWidth: true,
                    variant: 'outlined',
                    // error: !!formErrors.fromDate,
                  },
                }}
              />
            </Grid>
          </Grid>
        </Paper>
      </LocalizationProvider>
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

export default EsiPf;
