import {
  Dialog,
  DialogTitle,
  DialogContent,
  IconButton,
  Typography,
} from '@mui/material';
import { Close } from '@mui/icons-material';

export const AttendanceMissingPopup = ({ open, onClose, data }) => {
  if (!data) return null;

  return (
    <Dialog
      open={open}
      onClose={(event, reason) => {
        if (reason === 'backdropClick') return;
        onClose();
      }}
      maxWidth="xs"
      disableEscapeKeyDown
      fullWidth
    >
      <DialogTitle sx={{ pr: 5, pb: 1, fontSize: '14px', fontWeight: 600 }}>
        <span role="img" aria-label="">
          ⚠️
        </span>{' '}
        Attendance Not Updated
        <IconButton
          onClick={onClose}
          size="small"
          sx={{ position: 'absolute', right: 8, top: 8 }}
        >
          <Close fontSize="small" />
        </IconButton>
      </DialogTitle>
      <DialogContent sx={{ pt: 0 }}>
        <Typography variant="body2" sx={{ mb: 0.5 }}>
          Daily Attendance of following <strong>{data.numberOfDays}</strong>{' '}
          {data.numberOfDays === 1 ? 'day' : 'days'} is not updated.
        </Typography>
        <Typography
          variant="body2"
          sx={{ color: 'error.main', fontWeight: 500 }}
        >
          {data.dateOfAttendance.join(', ')}
        </Typography>
      </DialogContent>
    </Dialog>
  );
};
