import React from 'react';
import {
  Card,
  CardContent,
  Typography,
  Grid,
  Box,
  IconButton,
  Badge,
  BadgeMark,
  Alert,
} from '@mui/material';

import CalendarMonthOutlinedIcon from '@mui/icons-material/CalendarMonthOutlined';
import InfoRow from './InfoRow';
import { AccessAlarms, AccessTime, Edit, Person } from '@mui/icons-material';

const MobileCard = ({
  attendanceData,
  handleEditClick,
  isAttendanceLocked,
}) => {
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
        position: 'relative',
        pointerEvents: isAttendanceLocked ? 'none' : 'auto',
        opacity: isAttendanceLocked ? 0.6 : 1,
      }}
    >
      {isAttendanceLocked && (
        <Box
          sx={{
            position: 'absolute',
            top: 10,
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 10,
            pointerEvents: 'none',
          }}
        >
          <Alert
            severity="warning"
            sx={{
              py: 0.5,
              px: 2,
              fontSize: '12.5px',
              borderRadius: 1,
              boxShadow: 3,
            }}
          >
            Attendance locked.
          </Alert>
        </Box>
      )}
      <Grid container spacing={2}>
        {attendanceData.map((attendance, index) => {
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
                    S.No: {attendance.id || '-'}
                  </Typography>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <IconButton
                      size="small"
                      onClick={() => handleEditClick(attendance)}
                      sx={{
                        bgcolor: '#f1f1f1',
                        '&:hover': { bgcolor: '#e0e0e0' },
                      }}
                    >
                      <Edit fontSize="small" color="primary" />
                    </IconButton>
                  </Box>
                </Box>

                {/* Details Section */}
                <CardContent sx={{ pb: '16px !important' }}>
                  <Grid container spacing={2}>
                    <InfoRow
                      icon={<Person fontSize="inherit" color="info" />}
                      label="Employee name "
                      value={attendance?.empName || '-'}
                    />
                    <InfoRow
                      icon={<Person fontSize="inherit" color="info" />}
                      label="Emp Code "
                      value={attendance?.empManualCode || '-'}
                    />
                    <InfoRow
                      icon={<AccessAlarms fontSize="inherit" color="info" />}
                      label="Shift"
                      value={attendance.shiftName || '-'}
                    />
                    <InfoRow
                      icon={
                        <CalendarMonthOutlinedIcon
                          fontSize="inherit"
                          color="info"
                        />
                      }
                      label="Status."
                      value={attendance?.attendanceStatusName || '-'}
                    />

                    <InfoRow
                      icon={
                        <CalendarMonthOutlinedIcon
                          fontSize="inherit"
                          color="info"
                        />
                      }
                      label="In-Time"
                      value={attendance.inTime || '-'}
                    />
                    <InfoRow
                      icon={
                        <CalendarMonthOutlinedIcon
                          fontSize="inherit"
                          color="info"
                        />
                      }
                      label="Out-Time"
                      value={attendance.outTime || '-'}
                    />
                    <InfoRow
                      icon={<AccessTime fontSize="inherit" color="info" />}
                      label="Out Date"
                      value={attendance.outDate || '-'}
                    />
                    <InfoRow
                      icon={<AccessTime fontSize="inherit" color="info" />}
                      label="Late Time(min)"
                      value={attendance.lateMinutes || '-'}
                    />
                    <InfoRow
                      icon={<AccessTime fontSize="inherit" color="info" />}
                      label="OT(min)"
                      value={attendance.otMinutesActual || '-'}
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
