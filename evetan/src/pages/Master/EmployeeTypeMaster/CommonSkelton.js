import { Box, Paper, Skeleton } from '@mui/material';
import React from 'react';

const CommonSkelton = () => {
  return (
    // <Paper sx={{ p: 2, borderRadius: 2 }}>
    <Box
      sx={{
        height: '50vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-around',
        alignItems: 'center',
        padding: 0,
        backgroundColor: '#f4f6f8',
      }}
    >
      <Skeleton
        variant="rectangular"
        animation="wave"
        width="90%"
        height="25%"
      />
      <Skeleton
        variant="rectangular"
        animation="wave"
        width="90%"
        height="25%"
      />
      {/* <Skeleton
        variant="rectangular"
        animation="wave"
        width="90%"
        height="10%"
      />
      <Skeleton
        variant="rectangular"
        animation="wave"
        width="90%"
        height="10%"
      /> */}
    </Box>
    // </Paper>
  );
};

export default CommonSkelton;
