import { Typography } from '@mui/material';
import React from 'react';

const SectionHeader = ({ title }) => {
  return (
    <Typography
      variant="subtitle1"
      sx={{
        fontWeight: 600,
        mb: 2,
        color: '#0B3C5D',
      }}
    >
      {title}
    </Typography>
  );
};

export default SectionHeader;
