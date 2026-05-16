import { Box, Grid, Typography } from '@mui/material';

import General from './General';
import EsiPf from './EsiPf';
import Salary from './Salary';

// --- Conditional Content for the Tabs ---
export const TabContent = ({ activeTab, isDisabled }) => {
  switch (activeTab) {
    case 0:
      return <General isDisabled={isDisabled} />;
    case 1:
      return <EsiPf isDisabled={isDisabled} />;
    case 2:
      return <Salary isDisabled={isDisabled} />;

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
