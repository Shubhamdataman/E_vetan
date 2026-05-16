import { Box, Grid, Typography } from '@mui/material';
import Details1 from './Details1';
import General from './General';
import SalaryStructure from './SalaryStructure';
import BankAccountDetail from './BankAccountDetail';
import LeaveStructure from './LeaveStructure';
// --- Conditional Content for the Tabs ---
export const TabContent = ({ activeTab, isDisabled, cities, employeeData }) => {
  switch (activeTab) {
    case 0: // General Tab
      return <General isDisabled={isDisabled} cities={cities} />;
    case 1: // Details Tab
      return <Details1 isDisabled={isDisabled} />;
    case 2: // Salary Structure Tab
      return <SalaryStructure isDisabled={isDisabled} />;
    case 3:
      //Leave Structure
      return <LeaveStructure isDisabled={isDisabled} />;
    case 4:
      // Bank Account Detail Tab
      return <BankAccountDetail isDisabled={isDisabled} />;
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
