import React from 'react';
import { Card, CardContent, Typography, Grid, Box } from '@mui/material';
import CategoryIcon from '@mui/icons-material/Category';

// import BedIcon from "@mui/icons-material/Bed";

import ReservationIcon from '@mui/icons-material/Receipt';

import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import InfoRow from './InfoRow';

const MobileCard = ({ data }) => {
  return (
    <Box
      sx={{
        height: '400px',
        overflow: 'auto',
        border: '1px solid #ccc',
        borderRadius: '8px',
        p: 2,
        bgcolor: '#f9f9f9',
        mb: 2,
      }}
    >
      <Grid container spacing={2}>
        {data.map((gadget, index) => {
          return (
            <Grid item xs={12} key={index} mb={2}>
              <Card
                sx={{
                  borderRadius: 4,
                  bgcolor: 'white',
                  boxShadow: 2,
                  transition: 'transform 0.2s, box-shadow 0.2s',
                  '&:hover': {
                    boxShadow: 4,
                    transform: 'scale(1.02)',
                    cursor: 'pointer',
                  },
                }}
              >
                <Box
                  sx={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    //   bgcolor: ThemeContext.palette.primary.default,
                    borderBottom: '1px solid #e0e0e0',
                    p: 2,
                    pb: 1,
                    borderRadius: '16px 16px 0 0',
                  }}
                >
                  <Typography variant="subtitle2" fontWeight="bold">
                    S.No: {gadget.id || '-'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Typography variant="subtitle2" color="black">
                      {gadget.reason || 'No Guest'}
                    </Typography>
                  </Box>
                </Box>

                {/* Details Section */}
                <CardContent sx={{ pb: '16px !important' }}>
                  <Grid container spacing={2}>
                    <InfoRow
                      icon={<CategoryIcon fontSize="inherit" color="info" />}
                      label="Remark "
                      value={gadget.remark || '-'}
                    />
                    <InfoRow
                      icon={<CategoryIcon fontSize="inherit" color="info" />}
                      label="Mode "
                      value={gadget.mode || '-'}
                    />
                    <InfoRow
                      icon={
                        <CalendarMonthOutlinedIcon
                          fontSize="inherit"
                          color="info"
                        />
                      }
                      label="Date/Time"
                      value={gadget.dateTime || '-'}
                    />
                    <InfoRow
                      icon={<ReservationIcon fontSize="inherit" color="info" />}
                      label="User Name"
                      value={gadget.userName || '-'}
                    />
                    <InfoRow
                      icon={<ReservationIcon fontSize="inherit" color="info" />}
                      label="A/c Unit"
                      value={gadget.accountUnit || '-'}
                    />
                  </Grid>
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default MobileCard;
 