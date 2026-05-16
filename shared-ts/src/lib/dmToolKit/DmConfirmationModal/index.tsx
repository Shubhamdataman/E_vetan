import { WarningAmberRounded } from '@mui/icons-material';
import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogTitle,
  Divider,
  Typography,
} from '@mui/material';

interface DmConfirmationModalProps {
  state?: string;
  openCloseModal: boolean;
  handleCloseModal: (confirmed: boolean) => void;
}

const DmConfirmationModal = ({
  state = 'close',
  openCloseModal,
  handleCloseModal,
}: DmConfirmationModalProps) => {
  return (
    <Dialog
      open={openCloseModal}
      maxWidth="xs"
      fullWidth
      onClose={() => handleCloseModal(false)}
      PaperProps={{
        sx: {
          borderRadius: 2,
          boxShadow: 24,
        },
      }}
      sx={{
        backdropFilter: 'blur(4px)',
        backgroundColor: 'rgba(0,0,0,0.15)',
      }}
    >
      <DialogTitle sx={{ pb: 1 }}>
        <Box display="flex" alignItems="center" gap={1.5}>
          <WarningAmberRounded color="warning" fontSize="large" />
          <Typography variant="h6" fontWeight={600}>
            Are you sure you want to {state}?
          </Typography>
        </Box>
      </DialogTitle>

      <Divider />

      <DialogActions sx={{ px: 3, pb: 2 }}>
        <Button
          variant="outlined"
          onClick={() => handleCloseModal(false)}
          sx={{ minWidth: 90 }}
        >
          Cancel
        </Button>

        <Button
          variant="contained"
          color="info"
          onClick={() => handleCloseModal(true)}
          sx={{ minWidth: 90 }}
        >
          Yes, Confirm
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default DmConfirmationModal;