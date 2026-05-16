import React, { useState } from 'react';
import { Box, Grid, Paper, Typography } from '@mui/material';
import { DmTextfield } from '@dataman-erp/shared';
import { DmBox, useAuthContext } from '@dataman-erp/shared-ts';
import SectionHeader from '../../Master/LeaveEntry/SectionHeader';

import { useEnviroSettingCompanyContext } from '@dataman-erp/contexts';
const Salary = ({ isDisabled }) => {
  const { token } = useAuthContext();
  const { formData, setFormData, formErrors, setFormErrors } =
    useEnviroSettingCompanyContext();

  // console.log('FormData->', formData);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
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
        <SectionHeader title="Allowances Information" />
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={4}>
            <DmTextfield
              name="otherAllowances1"
              value={formData.otherAllowances1}
              onChange={handleChange}
              disabled={isDisabled}
              // error={!!formErrors.name}
              inputProps={{ maxLength: 20 }}
              variantMode="outlined"
              fullWidth
              size="small"
              label="Other Allowance 1"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <DmTextfield
              name="otherAllowances2"
              value={formData.otherAllowances2}
              onChange={handleChange}
              disabled={isDisabled}
              // error={!!formErrors.name}
              inputProps={{ maxLength: 20 }}
              variantMode="outlined"
              fullWidth
              size="small"
              label="Other Allowance 2"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <DmTextfield
              name="otherAllowances3"
              value={formData.otherAllowances3}
              onChange={handleChange}
              disabled={isDisabled}
              // error={!!formErrors.name}
              inputProps={{ maxLength: 20 }}
              variantMode="outlined"
              fullWidth
              size="small"
              label="Other Allowance 3"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <DmTextfield
              name="otherAllowances4"
              value={formData.otherAllowances4}
              onChange={handleChange}
              disabled={isDisabled}
              // error={!!formErrors.name}
              inputProps={{ maxLength: 20 }}
              variantMode="outlined"
              fullWidth
              size="small"
              label="Other Allowance 4"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <DmTextfield
              name="otherAllowances5"
              value={formData.otherAllowances5}
              onChange={handleChange}
              disabled={isDisabled}
              // error={!!formErrors.name}
              inputProps={{ maxLength: 20 }}
              variantMode="outlined"
              fullWidth
              size="small"
              label="Other Allowance 5"
            />
          </Grid>
        </Grid>
        <SectionHeader title="Deduction Information" />
        <Grid container spacing={2} sx={{ mb: 2 }}>
          <Grid item xs={12} sm={4}>
            <DmTextfield
              name="deductionInfo1"
              value={formData.deductionInfo1}
              onChange={handleChange}
              disabled={isDisabled}
              // error={!!formErrors.name}
              inputProps={{ maxLength: 20 }}
              variantMode="outlined"
              fullWidth
              size="small"
              label="Other Deduction 1"
            />
          </Grid>
          <Grid item xs={12} sm={4}>
            <DmTextfield
              name="deductionInfo2"
              value={formData.deductionInfo2}
              onChange={handleChange}
              disabled={isDisabled}
              // error={!!formErrors.name}
              inputProps={{ maxLength: 20 }}
              variantMode="outlined"
              fullWidth
              size="small"
              label="Other Deduction 2"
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

export default Salary;
