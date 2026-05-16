import React from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
} from '@mui/material';
import dayjs from 'dayjs';

const StatusModal = ({ formdata, open, message, onClose }) => {
  return (
    <Dialog
      open={open}
      PaperProps={{
        sx: {
          borderRadius: 3,
          padding: 1,
          background: 'linear-gradient(135deg, #e1e3e3, #a6becaff)',
          textAlign: 'center',
          minWidth: 350,
        },
      }}
    >
      <DialogTitle
        sx={{ fontSize: '1rem', color: '#0B3C5D', fontWeight: 'bold' }}
      >
        {new Date(formdata?.monthYear).toLocaleString('en-US', {
          month: 'short',
          year: 'numeric',
        })}
        - {formdata?.department?.departmentname}
      </DialogTitle>

      <DialogContent>
        <Typography variant="h6" sx={{ color: '#4e342e', mt: 1 }}>
          {message}
        </Typography>
      </DialogContent>

      <DialogActions sx={{ justifyContent: 'center', mt: 1 }}>
        <Button
          onClick={onClose}
          variant="contained"
          sx={{
            backgroundColor: '#0B3C5D',
            '&:hover': { backgroundColor: '#0B3C5D' },
            fontWeight: 'bold',
            px: 2,
            py: 1.5,
            borderRadius: 4,
            fontSize: '1rem',
          }}
        >
          OK
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default StatusModal;
