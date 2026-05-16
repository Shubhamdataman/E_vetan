import { Check, Close } from '@mui/icons-material';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  Grid2,
  IconButton,
  Paper,
  Tab,
  Tabs,
  Typography,
  useMediaQuery,
} from '@mui/material';

import React, { useState } from 'react';
import Receipt from './Receipt';
import CreditToCustomer from './CreditToCustomer';
import DmTextfield from '../../dmToolKit/DmTextfield';
function TabPanel({ children, value, index }) {
  return value === index && <Box sx={{ p: 0 }}>{children}</Box>;
}

const PaymentSettlement = ({ openDialog1, handleClose }) => {
  const isMobile = useMediaQuery('(max-width:600px)');
  const amountToBeCollected = 2000;
  const [balance, setBalance] = useState(amountToBeCollected);
  const [collectedAmt, setCollectedAmt] = useState('');
  const [tabValue, setTabValue] = useState(0);
  const handleTabChange = (event, newValue) => {
    setTabValue(newValue);
  };

  return (
    <Dialog
      open={openDialog1}
      fullWidth
      maxWidth="md"
      sx={{ backdropFilter: 'blur(4px)' }}
    >
      <DialogTitle
        sx={{
          p: 3,
          pb: '0px',
        }}
      >
        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
          }}
        >
          <Box>
            <Typography variant="h6">Payment</Typography>
            <Typography
              sx={{ color: '#989898', fontSize: '13px' }}
              variant="h6"
            >
              Fill Payment Details
            </Typography>
          </Box>
          <Box>
            <IconButton
              color="inherit"
              onClick={handleClose}
              aria-label="close"
            >
              <Check sx={{ mr: 1 }} />
            </IconButton>
            <IconButton
              color="inherit"
              onClick={handleClose}
              aria-label="close"
            >
              <Close sx={{ mr: 1 }} />
            </IconButton>
          </Box>
        </Box>
      </DialogTitle>
      <DialogContent sx={{ p: 2, pl: 3, pr: 3 }}>
        <Grid container spacing={2} sx={{ mt: 0.2 }}>
          <Grid
            className="dm-text-dotdot"
            item
            xs={6}
            md={6}
            sx={{ pt: '5px !important' }}
          >
            <Typography sx={{ fontSize: isMobile ? '11px' : '13px' }}>
              Reg. No
            </Typography>
            <Typography sx={{ fontSize: isMobile ? '0.9rem' : '1rem' }}>
              12345678958
            </Typography>
            {/* <DmTextfield
              label="Reg. No."
              variant="outlined"
              size="small"
              fullWidth
            /> */}
          </Grid>
          <Grid
            className="dm-text-dotdot"
            item
            xs={6}
            md={6}
            sx={{ textAlign: 'right', pt: '5px !important' }}
          >
            <Typography sx={{ fontSize: isMobile ? '11px' : '13px' }}>
              Customer Name
            </Typography>
            <Typography sx={{ fontSize: isMobile ? '0.9rem' : '1rem' }}>
              Govind Shukla
            </Typography>
          </Grid>
        </Grid>
        <Paper sx={{ width: '100%', mt: 1, boxShadow: 'initial' }}>
          <Box
            sx={{
              // maxWidth: { xs: 320, sm: 500, md: 600 },
              maxWidth: '100%',
              // bgcolor: 'background.paper',
              backgroundColor: '#f7f7f9',
              boxShadow: 'inset 0px 0px 5px #ccc',
              padding: '0px 6px',
              borderRadius: '10px',
            }}
          >
            <Tabs
              value={tabValue}
              onChange={handleTabChange}
              variant="scrollable"
              scrollButtons="auto"
              aria-label="scrollable auto tabs example"
              sx={{
                '& .MuiTab-root': {
                  // bgcolor: '#e0e0e0',
                  borderRadius: '4px 4px 0 0',
                  color: 'text.primary',
                  mr: 0.5,
                  '&.Mui-selected': {
                    bgcolor: 'white',
                    borderRadius: '10px',
                    boxShadow: '0px 0px 2px rgba(0,0,0,0.25)',
                    overflow: 'visible',
                    margin: '7px',
                  },
                },
              }}
            >
              <Tab label="Receipt" />
              <Tab label="Credit to Customer" />
              <Tab label="Credit to Organisation" />
            </Tabs>
          </Box>
          <Box
            sx={{
              maxWidth: '100%',
              marginTop: '10px',
              backgroundColor: '#f7f7f9',
              boxShadow: 'inset 0px 0px 5px #ccc',
              padding: '0',
              paddingBottom: '10px',
              borderRadius: '10px',
            }}
          >
            <TabPanel value={tabValue} index={0}>
              <Receipt
                balance={balance}
                setBalance={setBalance}
                amtToBeCollected={amountToBeCollected}
              />
            </TabPanel>
            <TabPanel value={tabValue} index={1}>
              <CreditToCustomer
                balance={balance}
                setBalance={setBalance}
                amtToBeCollected={amountToBeCollected}
              />
            </TabPanel>
          </Box>
          {/* <TabPanel value={tabValue} index={2}>
            <C2O setBalance={setBalance}/>
          </TabPanel> */}
        </Paper>
        <Box
          sx={{
            maxWidth: '100%',
            marginTop: '10px',
            backgroundColor: '#f7f7f9',
            boxShadow: 'inset 0px 0px 5px #ccc',
            padding: '8px 12px',
            borderRadius: '10px',
          }}
        >
          <Grid
            container
            justifyContent={'space-between'}
            spacing={2}
            sx={{ mt: 0 }}
          >
            <Grid item xs={3} md={3} sx={{ pt: '0px !important' }}>
              <Typography sx={{ fontSize: isMobile ? '10px' : '12px' }}>
                Amount
              </Typography>
              <Typography
                sx={{
                  fontSize: isMobile ? '1rem' : '1.2rem',
                  fontWeight: 'bold',
                  color: '#4caf50',
                }}
              >
                {amountToBeCollected}
              </Typography>
            </Grid>
            <Grid
              item
              xs={3}
              md={3}
              sx={{ textAlign: 'center', pt: '0px !important' }}
            >
              <Typography sx={{ fontSize: isMobile ? '10px' : '12px' }}>
                Receipt
              </Typography>
              <Typography
                sx={{
                  fontSize: isMobile ? '1rem' : '1.2rem',
                  fontWeight: 'bold',
                  color: '#4caf50',
                }}
              >
                300
              </Typography>
            </Grid>
            <Grid
              item
              xs={3}
              md={3}
              sx={{ textAlign: 'center', pt: '0px !important' }}
            >
              <Typography sx={{ fontSize: isMobile ? '10px' : '12px' }}>
                Credited
              </Typography>
              <Typography
                sx={{
                  fontSize: isMobile ? '1rem' : '1.2rem',
                  fontWeight: 'bold',
                  color: '#4caf50',
                }}
              >
                200
              </Typography>
            </Grid>
            <Grid
              item
              xs={3}
              md={3}
              sx={{ textAlign: 'right', pt: '0px !important' }}
            >
              <Typography sx={{ fontSize: isMobile ? '10px' : '12px' }}>
                Balance
              </Typography>
              <Typography
                sx={{
                  fontSize: isMobile ? '1rem' : '1.2rem',
                  fontWeight: 'bold',
                  color: '#4caf50',
                }}
              >
                {balance}
              </Typography>
            </Grid>
          </Grid>
        </Box>
        <Grid
          container
          justifyContent={'space-between'}
          spacing={2}
          sx={{ pt: '20px !important' }}
        >
          <Grid item xs={6} md={6}>
            <DmTextfield
              size="small"
              fullWidth
              value={collectedAmt}
              onChange={(e) => setCollectedAmt(e.target.value)}
              type="number"
              label="Collected"
            />
          </Grid>
          <Grid
            item
            xs={6}
            md={6}
            sx={{ textAlign: 'right', pt: '12px !important' }}
          >
            <Typography sx={{ fontSize: isMobile ? '10px' : '12px' }}>
              Return
            </Typography>
            <Typography
              sx={{
                fontSize: isMobile ? '1rem' : '1.2rem',
                fontWeight: 'bold',
                color: '#4caf50',
              }}
            >
              1500
            </Typography>
          </Grid>
        </Grid>
      </DialogContent>
    </Dialog>
  );
};

export default PaymentSettlement;
