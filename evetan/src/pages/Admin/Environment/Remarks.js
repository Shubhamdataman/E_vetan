import React, { useState, useRef, useEffect } from 'react';
import { Box, IconButton, Modal, Button, TextField } from '@mui/material';
import MoreHorizIcon from '@mui/icons-material/MoreHoriz';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { DmTextfield } from '@dataman-erp/shared';

const ReusableRemarks = ({
  label = 'Remarks',
  value = '',
  maxLength,
  onChange,
  disabled = false,
  error = false,
  helperText = '',
}) => {
  const [open, setOpen] = useState(false);
  const textAreaRef = useRef(null);

  // 🔥 Auto focus + cursor at end when modal opens
  useEffect(() => {
    if (open && textAreaRef.current) {
      const input = textAreaRef.current.querySelector('textarea');
      if (input) {
        input.focus();
        input.selectionStart = input.value.length;
        input.selectionEnd = input.value.length;
      }
    }
  }, [open]);

  return (
    <>
      {/* Small Field */}
      <DmTextfield
        fullWidth
        label={label}
        value={value}
        inputProps={{
          maxLength: maxLength,
        }}
        disabled={disabled}
        error={error}
        helperText={helperText}
        onChange={onChange}
        InputProps={{
          endAdornment: (
            <IconButton disabled={disabled} onClick={() => setOpen(true)}>
              <MoreHorizIcon />
            </IconButton>
          ),
        }}
      />

      {/* Modal */}
      <Modal open={open}>
        <Box
          sx={{
            width: '60%',
            height: '50vh',
            bgcolor: '#f5f5f5',
            position: 'absolute',
            top: '50%',
            left: '50%',
            transform: 'translate(-50%, -50%)',
            border: '3px solid #3f51b5',
            boxShadow: 24,
            display: 'flex',
            flexDirection: 'column',
            borderRadius: 2,
          }}
        >
          {/* Header */}
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              bgcolor: '#e0e0e0',
              px: 2,
              py: 1,
            }}
          >
            <Box>
              <IconButton size="small" onClick={() => setOpen(false)}>
                <CheckIcon />
              </IconButton>
              <IconButton size="small" onClick={() => setOpen(false)}>
                <CloseIcon />
              </IconButton>
            </Box>

            <Button variant="contained" size="small">
              {label}
            </Button>
          </Box>

          {/* Large Text Area */}
          <Box sx={{ flex: 1, p: 2 }}>
            <TextField
              inputRef={textAreaRef}
              fullWidth
              multiline
              value={value}
              inputProps={{
                maxLength: maxLength,
              }}
              onChange={onChange}
              sx={{
                height: '100%',
                '& .MuiInputBase-root': {
                  height: '100%',
                  alignItems: 'flex-start',
                },
              }}
            />
          </Box>
        </Box>
      </Modal>
    </>
  );
};

export default ReusableRemarks;
