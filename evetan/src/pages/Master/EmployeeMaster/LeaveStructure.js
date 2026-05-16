import {
  Box,
  Grid,
  TextField,
  Typography,
  useTheme,
  useMediaQuery,
  Paper,
  Card,
  CardContent,
  Fade,
  Grow,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import { useState, useEffect, useMemo } from 'react';
import { updateLeaveStructure } from '@dataman-erp/redux_states';

const LeaveStructure = ({ isDisabled }) => {
  const dispatch = useDispatch();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const isTablet = useMediaQuery(theme.breakpoints.down('md'));

  const employeeData = useSelector((state) => state.employeeMaster);

  // Get leave structure data from Redux store
  const storedLeaveData = useSelector(
    (state) => state.leaveStructure?.empLeaveStructureDTO || []
  );

  // useEffect(()=>{
  //   console.log("storedLeave", storedLeaveData);
  // }, [storedLeaveData]);
  
  // Memoize the API leave types to prevent unnecessary re-renders
  const apiLeaveTypes = useMemo(() => {
    return employeeData?.masterData?.leaveNature || [];
  }, [employeeData?.masterData?.leaveNature]);

  // Initialize state for leave data
  const [leaveData, setLeaveData] = useState([]);

  // Function to validate and format number input with one decimal place
  const validateNumberInput = (value) => {
    let cleaned = value.replace(/[^0-9.]/g, '');
    const parts = cleaned.split('.');
    if (parts.length > 2) {
      cleaned = parts[0] + '.' + parts.slice(1).join('');
    }
    if (parts.length === 2) {
      cleaned = parts[0] + '.' + parts[1].slice(0, 1);
    }
    if (
      cleaned.startsWith('0') &&
      cleaned.length > 1 &&
      !cleaned.startsWith('0.')
    ) {
      cleaned = cleaned.replace(/^0+/, '');
    }
    if (cleaned === '' || cleaned === '.') {
      return '';
    }
    const num = parseFloat(cleaned);
    return isNaN(num) ? '' : num.toString();
  };

  const handleInputChange = (value, index, field) => {
    const validatedValue = validateNumberInput(value);

    setLeaveData((prevData) => {
      const updatedData = [...prevData];
      updatedData[index] = {
        ...updatedData[index],
        [field]: validatedValue === '' ? 0 : parseFloat(validatedValue),
      };

      if (field === 'openingCount' || field === 'currentCount') {
        const openingCount =
          field === 'openingCount'
            ? validatedValue === ''
              ? 0
              : parseFloat(validatedValue)
            : updatedData[index].openingCount;
        const currentCount =
          field === 'currentCount'
            ? validatedValue === ''
              ? 0
              : parseFloat(validatedValue)
            : updatedData[index].currentCount;
        updatedData[index].leaveCount = openingCount + currentCount;
      }

      dispatch(
        updateLeaveStructure({
          empLeaveStructureDTO: updatedData,
        })
      );

      return updatedData;
    });
  };

   // Initialize leave data from Redux store or create from master data
  useEffect(() => {
    if (apiLeaveTypes && apiLeaveTypes.length > 0) {
      // If we have stored leave data in Redux, use it
      if (storedLeaveData && storedLeaveData.length > 0) {
        // console.log("Using stored leave data from Redux:", storedLeaveData);
        setLeaveData(storedLeaveData);
      } else {
        // Otherwise, initialize from master leave types
        // console.log("Initializing leave data from master types");
        const initialData = apiLeaveTypes.map((leaveType) => ({
          leaveNatureCode: leaveType.code || '',
          leaveNatureName: leaveType.name || '',
          openingCount: 0,
          currentCount: 0,
          leaveCount: 0,
          consumedCount: 0,
          manualCode: '',
          subCode: null,
          vSNo: null
        }));
        
        setLeaveData(initialData);
        dispatch(
          updateLeaveStructure({
            empLeaveStructureDTO: initialData,
          })
        );
      }
    }
  }, [apiLeaveTypes, dispatch, storedLeaveData]);

  // If no leave types are available yet, show loading state
  if (!apiLeaveTypes || apiLeaveTypes.length === 0) {
    return (
      <Fade in timeout={300}>
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            Loading leave types...
          </Typography>
        </Box>
      </Fade>
    );
  }

  // If leaveData is empty but we have leave types, show empty state
  if (leaveData.length === 0) {
    return (
      <Fade in timeout={300}>
        <Box sx={{ p: 2, textAlign: 'center' }}>
          <Typography variant="body2" color="text.secondary">
            No leave data available
          </Typography>
        </Box>
      </Fade>
    );
  }

  return (
    <Box sx={{ p: { xs: 1, sm: 2 } }}>

      {/* Desktop/Tablet Header */}
      {!isMobile && (
        <Paper
          sx={{
            mb: 1,
            p: 1,
            background: 'linear-gradient(90deg, #1976d2 0%, #2196f3 100%)',
            color: 'white',
            borderRadius: 1,
          }}
        >
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} md={4} lg={3}>
              <Typography variant="caption" fontWeight="600">
                Leave Type
              </Typography>
            </Grid>
            <Grid item xs={4} md={2} lg={3}>
              <Typography
                variant="caption"
                fontWeight="600"
                align={isTablet ? 'center' : 'left'}
              >
                Opening
              </Typography>
            </Grid>
            <Grid item xs={4} md={2} lg={3}>
              <Typography
                variant="caption"
                fontWeight="600"
                align={isTablet ? 'center' : 'left'}
              >
                Current
              </Typography>
            </Grid>
            <Grid item xs={4} md={2} lg={3}>
              <Typography
                variant="caption"
                fontWeight="600"
                align={isTablet ? 'center' : 'left'}
              >
                Total
              </Typography>
            </Grid>
          </Grid>
        </Paper>
      )}

      {/* Leave Type Rows */}
      {leaveData.map((leave, index) => {
        if (isMobile) {
          return (
            <Grow key={leave.leaveNatureCode} in timeout={300 + index * 50}>
              <Card
                sx={{
                  mb: 1.5,
                  borderRadius: 2,
                  border: '1px solid rgba(25, 118, 210, 0.1)',
                  backgroundColor: index % 2 === 0 ? '#f8f9fa' : '#ffffff',
                  position: 'relative',
                  '&::before': {
                    content: '""',
                    position: 'absolute',
                    top: 0,
                    left: 0,
                    width: 4,
                    height: '100%',
                    background: '#1976d2',
                  }
                }}
              >
                <CardContent sx={{ p: 1.5 }}>
                  {/* Leave Type Header */}
                  <Typography
                    variant="body2"
                    fontWeight="600"
                    sx={{ mb: 1.5, color: 'primary.main' }}
                  >
                    {leave.leaveNatureName}
                  </Typography>

                  <Grid container spacing={3}>
                    {/* Opening Leave */}
                    <Grid item xs={6}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ mb: 0.5, display: 'block', fontSize: '0.75rem' }}
                      >
                        Opening
                      </Typography>
                      <TextField
                        size="small"
                        value={
                          leave.openingCount === 0
                            ? ''
                            : leave.openingCount.toString()
                        }
                        onChange={(e) =>
                          handleInputChange(e.target.value, index, 'openingCount')
                        }
                        onBlur={(e) => {
                          if (e.target.value !== '') {
                            const num = parseFloat(e.target.value);
                            if (num % 1 === 0) {
                              handleInputChange(
                                num.toFixed(1),
                                index,
                                'openingCount'
                              );
                            }
                          }
                        }}
                        disabled={isDisabled}
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1,
                            fontSize: '0.875rem',
                            height: '36px',
                          }
                        }}
                        inputProps={{
                          style: { 
                            textAlign: 'center',
                            fontSize: '0.875rem',
                            padding: '8px 6px'
                          },
                          inputMode: 'decimal',
                          placeholder: '0.0',
                        }}
                      />
                    </Grid>

                    {/* Current Leave */}
                    <Grid item xs={6}>
                      <Typography
                        variant="caption"
                        color="text.secondary"
                        sx={{ mb: 0.5, display: 'block', fontSize: '0.75rem' }}
                      >
                        Current
                      </Typography>
                      <TextField
                        size="small"
                        value={
                          leave.currentCount === 0
                            ? ''
                            : leave.currentCount.toString()
                        }
                        onChange={(e) =>
                          handleInputChange(e.target.value, index, 'currentCount')
                        }
                        onBlur={(e) => {
                          if (e.target.value !== '') {
                            const num = parseFloat(e.target.value);
                            if (num % 1 === 0) {
                              handleInputChange(
                                num.toFixed(1),
                                index,
                                'currentCount'
                              );
                            }
                          }
                        }}
                        disabled={isDisabled}
                        fullWidth
                        sx={{
                          '& .MuiOutlinedInput-root': {
                            borderRadius: 1,
                            fontSize: '0.875rem',
                            height: '36px',
                          }
                        }}
                        inputProps={{
                          style: { 
                            textAlign: 'center',
                            fontSize: '0.875rem',
                            padding: '8px 6px'
                          },
                          inputMode: 'decimal',
                          placeholder: '0.0',
                        }}
                      />
                    </Grid>

                    {/* Total Leave */}
                    <Grid item xs={12} sx={{ mt: 1.5 }}>
                      <Box
                        sx={{
                          p: 1,
                          borderRadius: 1,
                          background: '#e3f2fd',
                          border: '1px solid #bbdefb',
                        }}
                      >
                        <Typography
                          variant="caption"
                          fontWeight="600"
                          color="primary.dark"
                          sx={{ mb: 0.5, display: 'block', fontSize: '0.75rem' }}
                        >
                          Total Leave
                        </Typography>
                        <Typography
                          variant="body1"
                          fontWeight="700"
                          color="primary.main"
                          sx={{ textAlign: 'center', fontSize: '1rem' }}
                        >
                          {leave.leaveCount.toFixed(1)}
                        </Typography>
                      </Box>
                    </Grid>
                  </Grid>
                </CardContent>
              </Card>
            </Grow>
          );
        }

        // Desktop/Tablet layout
        return (
          <Grow key={leave.leaveNatureCode} in timeout={200 + index * 30}>
            <Paper
              sx={{
                mb: 1,
                p: 1.5,
                backgroundColor: index % 2 === 0 ? '#f8f9fa' : '#ffffff',
                borderRadius: 1,
                border: '1px solid rgba(0, 0, 0, 0.08)',
              }}
            >
              <Grid container spacing={1} alignItems="center">
                {/* Leave Type */}
                <Grid item xs={12} md={4} lg={3}>
                  <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Box
                      sx={{
                        width: 32,
                        height: 32,
                        borderRadius: '8px',
                        background: 'linear-gradient(135deg, #1976d2, #2196f3)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        color: 'white',
                        fontWeight: '600',
                        fontSize: '0.875rem',
                      }}
                    >
                      {leave.leaveNatureName.charAt(0)}
                    </Box>
                    <Typography
                      variant="body2"
                      fontWeight="600"
                      sx={{
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {leave.leaveNatureName}
                    </Typography>
                  </Box>
                </Grid>

                {/* Opening Leave */}
                <Grid item xs={4} md={2} lg={3}>
                  <TextField
                    size="small"
                    value={
                      leave.openingCount === 0 ? '' : leave.openingCount.toString()
                    }
                    onChange={(e) =>
                      handleInputChange(e.target.value, index, 'openingCount')
                    }
                    onBlur={(e) => {
                      if (e.target.value !== '') {
                        const num = parseFloat(e.target.value);
                        if (num % 1 === 0) {
                          handleInputChange(num.toFixed(1), index, 'openingCount');
                        }
                      }
                    }}
                    disabled={isDisabled}
                    fullWidth
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        height: '36px',
                        fontSize: '0.875rem',
                      }
                    }}
                    inputProps={{
                      style: {
                        textAlign: 'center',
                        fontSize: '0.875rem',
                        padding: '8px 6px'
                      },
                      inputMode: 'decimal',
                      placeholder: '0.0',
                    }}
                  />
                </Grid>

                {/* Current Leave */}
                <Grid item xs={4} md={2} lg={3}>
                  <TextField
                    size="small"
                    value={
                      leave.currentCount === 0 ? '' : leave.currentCount.toString()
                    }
                    onChange={(e) =>
                      handleInputChange(e.target.value, index, 'currentCount')
                    }
                    onBlur={(e) => {
                      if (e.target.value !== '') {
                        const num = parseFloat(e.target.value);
                        if (num % 1 === 0) {
                          handleInputChange(num.toFixed(1), index, 'currentCount');
                        }
                      }
                    }}
                    disabled={isDisabled}
                    fullWidth
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        height: '36px',
                        fontSize: '0.875rem',
                      }
                    }}
                    inputProps={{
                      style: {
                        textAlign: 'center',
                        fontSize: '0.875rem',
                        padding: '8px 6px'
                      },
                      inputMode: 'decimal',
                      placeholder: '0.0',
                    }}
                  />
                </Grid>

                {/* Total Leave */}
                <Grid item xs={4} md={2} lg={3}>
                  <Box
                    sx={{
                      p: 1,
                      borderRadius: 1,
                      background: '#1976d2',
                      textAlign: 'center',
                      color: 'white',
                    }}
                  >
                    <Typography
                      variant="body2"
                      fontWeight="700"
                      sx={{ fontSize: '0.875rem' }}
                    >
                      {leave.leaveCount.toFixed(1)}
                    </Typography>
                  </Box>
                </Grid>
              </Grid>
            </Paper>
          </Grow>
        );
      })}

      {/* Footer Note */}
      <Fade in timeout={500}>
        <Box
          sx={{
            mt: 2,
            pt: 1.5,
            borderTop: '1px dashed #e0e0e0',
          }}
        >
          <Typography
            variant="caption"
            color="text.secondary"
            sx={{ fontSize: '0.75rem', display: 'block', textAlign: 'center' }}
          >
            <strong>Total Leave = Opening Leave + Current Leave</strong>
            <br />
            Values accept one decimal place
          </Typography>
        </Box>
      </Fade>
    </Box>
  );
};

export default LeaveStructure;