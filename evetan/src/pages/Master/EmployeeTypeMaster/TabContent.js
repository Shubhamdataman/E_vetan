import {
  Box,
  Grid,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import { DmTextfield, DmAutocomplete } from '@dataman-erp/shared';

import SectionHeader from '../LeaveEntry/SectionHeader';
// --- Conditional Content for the Tabs ---
export const TabContent = ({
  activeTab,
  formData,
  isDisabled,
  activeOptions,
  handleChange,
  handleAutoChange,
  formErrors,
  handleChange1,
  leaveData,
}) => {
  switch (activeTab) {
    case 0:
      return (
        <Paper
          elevation={1}
          sx={{
            p: 2,
            // mb: 3,
            borderRadius: 2,
            // border: '1px solid #d0d7de',
            backgroundColor: '#f9fbfc',
            border: '1px solid #b0bec5',
            elevation: 3,
          }}
        >
          <SectionHeader title="Employee Type Details" />
          <Grid container spacing={2} alignItems="center">
            <Grid item xs={12} sm={6} md={6}>
              <DmTextfield
                name="name"
                value={formData.name}
                onChange={handleChange}
                disabled={isDisabled}
                error={!!formErrors.name}
                helperText={formErrors.name}
                variantMode="outlined"
                fullWidth
                size="small"
                label="Employee Type"
              />
            </Grid>

            <Grid item xs={12} sm={6} md={6}>
              <DmTextfield
                name="printSerialNo"
                value={formData.printSerialNo}
                onChange={handleChange}
                disabled={isDisabled}
                error={!!formErrors.printSerialNo}
                helperText={formErrors.printSerialNo}
                variantMode="outlined"
                fullWidth
                size="small"
                label="Print Sequence No."
              />
            </Grid>

            <Grid item xs={12} sm={6} md={6}>
              <DmAutocomplete
                options={activeOptions}
                value={
                  activeOptions.find(
                    (opt) => String(opt.value) === String(formData.isActive)
                  ) || null
                }
                onChange={(event, value) => handleAutoChange('isActive', value)}
                fullWidth
                //   disabled={!isEditable}
                getOptionLabel={(option) => option?.label || ''}
                isOptionEqualToValue={(option, value) =>
                  option.value === value.value
                }
                renderInput={(params) => (
                  <DmTextfield
                    {...params}
                    error={!!formErrors.isActive}
                    helperText={formErrors.isActive}
                    disabled={isDisabled}
                    variantMode="outlined"
                    fullWidth
                    size="small"
                    label="Active"
                  />
                )}
              />
            </Grid>
          </Grid>
        </Paper>
      );
    case 1:
      return (
        <Paper
          elevation={1}
          sx={{
            p: 2,
            // mb: 3,
            borderRadius: 2,
            // border: '1px solid #d0d7de',
            backgroundColor: '#f9fbfc',
            border: '1px solid #b0bec5',
            elevation: 3,
          }}
        >
          <SectionHeader title="Leave Structure Details" />
          <Box>
            <TableContainer component={Paper} elevation={3}>
              <Table size="small">
                <TableHead>
                  <TableRow sx={{ backgroundColor: '#f1f5f9' }}>
                    <TableCell sx={{ fontWeight: 600 }}>Leave Type</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Manual Code</TableCell>
                    <TableCell sx={{ fontWeight: 600 }}>Leave Count</TableCell>
                  </TableRow>
                </TableHead>

                <TableBody>
                  {leaveData.map((row, index) => (
                    <TableRow key={row.code}>
                      <TableCell>{row.name}</TableCell>
                      <TableCell>{row.code}</TableCell>
                      <TableCell sx={{ width: 150 }}>
                        <TextField
                          value={row.count}
                          onChange={(e) => handleChange1(index, e.target.value)}
                          disabled={isDisabled}
                          size="small"
                          fullWidth
                          inputProps={{
                            inputMode: 'decimal',
                            style: { textAlign: 'center' },
                            placeholder: '0.0',
                          }}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>

            {/* Optional debug */}
            {/* <pre>{JSON.stringify(leaveData, null, 2)}</pre> */}
          </Box>
        </Paper>
      );
    default:
      return (
        <Box
          sx={{
            p: 4,
            textAlign: 'center',
            height: 100,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Typography variant="body1" color="text.secondary">
            {/* Content for **{tabLabels[activeTab]}** Tab. Current Mode: {mode}. */}
          </Typography>
        </Box>
      );
  }
};
