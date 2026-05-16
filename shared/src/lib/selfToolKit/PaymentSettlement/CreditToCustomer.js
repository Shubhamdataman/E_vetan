import { Box, Grid, useMediaQuery } from '@mui/material';
import React, { useState } from 'react';
import DmTextfield from '../../dmToolKit/DmTextfield';
import { handleKeyDown } from '../../handleKeydown';

const CreditToCustomer = ({ balance, setBalance, amtToBeCollected }) => {
  const isMobile = useMediaQuery('(max-width:600px)');
  const [formData, setFormData] = useState({
    mobileNo: '',
    name: '',
    amount: '',
  });
  return (
    <Box
      sx={{
        width: 'calc(100% - 26px)',
        margin: 'auto',
        // mt: 1,
        // padding: isMobile ? 2 : 5,
      }}
    >
      <Grid container spacing={2} sx={{ mb: 0, mt: 1 }}>
        <Grid item xs={12} md={6}>
          <DmTextfield
            variant="outlined"
            size="small"
            fullWidth
            label="Mobile No."
            value={formData.mobileNo}
            onKeyDown={(event) => handleKeyDown(event, 10)}
            inputProps={{
              inputMode: 'numeric',
              pattern: '[0-9]*',
              maxLength: 10,
            }}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, mobileNo: e.target.value }))
            }
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <DmTextfield
            variant="outlined"
            size="small"
            fullWidth
            value={formData.name}
            label="Customer Name"
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, name: e.target.value }))
            }
          />
        </Grid>
        <Grid item xs={12} md={6}>
          <DmTextfield
            variant="outlined"
            size="small"
            fullWidth
            label="Amount"
            value={formData.amount}
            onChange={(e) =>
              setFormData((prev) => ({ ...prev, amount: e.target.value }))
            }
          />
        </Grid>
      </Grid>
    </Box>
  );
};

export default CreditToCustomer;
