import React from 'react';
import { Grid, Typography, Box } from '@mui/material';

interface InfoRowProps {
  label: string;
  value: string | number;
  icon?: React.ReactNode;
}

function InfoRow({ label, value, icon }: InfoRowProps) {
  return (
    <Grid
      item
      xs={12}
      sm={6}
      sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
    >
      {icon && (
        <Box sx={{ display: 'flex', alignItems: 'center' }}>
          {icon}
        </Box>
      )}

      <Typography variant="caption" color="text.secondary">
        {label}
      </Typography>

      <Typography
        variant="caption"
        fontWeight="bold"
        sx={{
          marginLeft: 'auto',
          textAlign: 'right',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
          whiteSpace: 'nowrap',
          maxWidth: '60%',
        }}
      >
        {value}
      </Typography>
    </Grid>
  );
}

export default InfoRow;
