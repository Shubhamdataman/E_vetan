import { Box, Grid, useMediaQuery } from '@mui/material';
import React from 'react';
import DmTextfield from '../../dmToolKit/DmTextfield';

const C2O = () => {
  const isMobile = useMediaQuery('(max-width:600px)');
  return (
    <Box
      sx={{
        width: isMobile ? '95%' : '85%',
        margin: 'auto',
        // mt: 1,
        // padding: isMobile ? 2 : 5,
      }}
    >
      <Grid container spacing={2} sx={{ mb: 1 }}>
        <Grid item xs={12} md={6}>
          <DmTextfield
            variant="outlined"
            size="small"
            fullWidth
            label="Organization"
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <DmTextfield variant="outlined" size="small" fullWidth label="Amount" />
        </Grid>
        <Grid item xs={12} md={6}>
          <DmTextfield
            variant="outlined"
            size="small"
            fullWidth
            label="Emp./Policy/Service No."
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <DmTextfield
            variant="outlined"
            size="small"
            fullWidth
            label="Card Holder Name"
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <DmTextfield
            variant="outlined"
            size="small"
            fullWidth
            label="Relationship"
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <DmTextfield
            variant="outlined"
            size="small"
            fullWidth
            label="Rank No.."
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default C2O;
