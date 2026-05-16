import { AppBar, Box, Toolbar, Typography } from '@mui/material';
import React from 'react';
import { theme } from '../../Master/EmployeeMaster/utils';

const PayslipAppBar = ({ title }) => {
  return (
    <AppBar
      position="static"
      color="primary"
      sx={{ zIndex: theme.zIndex.drawer + 1 }}
    >
      <Toolbar
        variant="dense"
        sx={{ minHeight: '48px', justifyContent: 'flex-start' }}
      >
        <Typography
          variant="h6"
          component="div"
          sx={{
            fontWeight: 600,
            display: 'block',
            fontSize: { xs: '12px', sm: '16px' },
            mr: 1,
          }}
        >
          {title}
        </Typography>

        <Box sx={{ flexGrow: 1 }} />
      </Toolbar>
    </AppBar>
  );
};

export default PayslipAppBar;
