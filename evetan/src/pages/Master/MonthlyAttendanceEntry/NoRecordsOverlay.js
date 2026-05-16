import { Box, Typography } from '@mui/material';
import React from 'react';

const NoRecordsOverlay = () => {
  return (
    <Box
      sx={{
        height: '100%',
        minHeight: 100,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 1.5,
        color: '#5f6f7a',
      }}
    >
      {/* <Inbox sx={{ fontSize: 25, color: '#9db4c0' }} /> */}
      <Typography variant="subtitle1" fontWeight={600}>
        No Records Found
      </Typography>
      <Typography variant="caption">
        {/* Please select Department & Month/Year or Fill Attendance */}
      </Typography>
    </Box>
  );
};

export default NoRecordsOverlay;
