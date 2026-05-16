import React, { useState } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  Box,
  Typography,
  IconButton,
  Grid,
  Menu,
  MenuItem,
  ListItemIcon,
  TextField,
  DialogActions,
  Button,
} from '@mui/material';
import {
  MoreVert as MoreVertIcon,
  Close as CloseIcon,
  Check,
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Edit,
} from '@mui/icons-material';
import { useDropzone } from 'react-dropzone';

const MAX_SIZE = 5 * 1024 * 1024; // 5MB
const ALLOWED_TYPES = [
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'application/vnd.ms-excel',
  'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
  'text/plain',
];

export default function DocumentUploadModal({ open, onClose }) {
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [anchorEl, setAnchorEl] = useState(null);
  const [selectedIndex, setSelectedIndex] = useState(null);
  const [remarkOpen, setRemarkOpen] = useState(false);
  const [remarkValue, setRemarkValue] = useState('');

  const openMenu = Boolean(anchorEl);

  const handleMenuOpen = (event, index) => {
    setAnchorEl(event.currentTarget);
    setSelectedIndex(index);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
    setSelectedIndex(null);
  };

  const onDrop = (acceptedFiles, fileRejections) => {
    setError('');
    if (fileRejections.length > 0) {
      setError('Invalid file type or size exceeded (Max 5MB)');
      return;
    }
    const filesWithTime = acceptedFiles.map((file) => ({
      file,
      uploadedAt: new Date(),
      remark: '',
    }));
    setFiles((prev) => [...prev, ...filesWithTime]);
  };
  const handleRemarkOpen = () => {
    setRemarkValue(files[selectedIndex]?.remark || '');
    setRemarkOpen(true);
    handleMenuClose();
  };

  const handleRemarkSave = () => {
    const updated = [...files];
    updated[selectedIndex].remark = remarkValue;
    setFiles(updated);
    setRemarkOpen(false);
  };

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: true,
    maxSize: MAX_SIZE,
    accept: ALLOWED_TYPES.reduce((acc, type) => {
      acc[type] = [];
      return acc;
    }, {}),
    onDrop,
  });

  const removeFile = (index) => {
    const updated = [...files];
    updated.splice(index, 1);
    setFiles(updated);
  };

  const handleSave = () => {
    if (files.length === 0) {
      setError('Please upload at least one document');
      return;
    }
    console.log('Files ready for API 👉', files);
    alert('Files stored in state (API later)');
    onClose();
  };

  const downloadFile = (file) => {
    const url = URL.createObjectURL(file);
    const a = document.createElement('a');
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <>
      <Dialog
        open={open}
        maxWidth="sm"
        fullWidth
        sx={{ backdropFilter: 'blur(1px)' }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 2,
            py: 1,
            background: 'linear-gradient(90deg, #0f2027, #203a43, #2c5364)',
            borderBottom: '1px solid #1c3d4f',
          }}
        >
          <Typography
            variant="h6"
            sx={{ color: '#fff', fontSize: 16, fontWeight: 500 }}
          >
            Upload Documents
          </Typography>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,0.08)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
              }}
              onClick={onClose}
            >
              <CloseIcon sx={{ color: '#ff6b6b', fontSize: 18 }} />
            </IconButton>
            <IconButton
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,0.08)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
              }}
              onClick={handleSave}
            >
              <Check sx={{ color: '#4cd137', fontSize: 18 }} />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          {/* Dropzone */}
          <Box
            {...getRootProps()}
            sx={{
              border: '2px dashed #ccc',
              borderRadius: 2,
              mt: 2,
              p: 4,
              textAlign: 'center',
              cursor: 'pointer',
              bgcolor: isDragActive ? '#f5f5f5' : '#fafafa',
            }}
          >
            <input {...getInputProps()} />
            <CloudUploadIcon sx={{ fontSize: 40 }} color="primary" />
            <Typography mt={1}>
              Drag & drop files or{' '}
              <strong style={{ color: '#1976d2' }}>Browse</strong>
            </Typography>
            <Typography variant="caption" color="text.secondary">
              pdf, doc, docx, xls, xlsx, txt (Max 5MB)
            </Typography>
          </Box>

          {/* File List */}
          {files.length > 0 && (
            <Grid container spacing={2} sx={{ mt: 2 }}>
              {files.map(({ file, uploadedAt }, index) => (
                <Grid item xs={12} sm={6} key={index}>
                  <Box
                    sx={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      border: '1px solid #ddd',
                      borderRadius: 1,
                      p: 1.5,
                    }}
                  >
                    <Box sx={{ overflow: 'hidden' }}>
                      <Typography
                        variant="body2"
                        noWrap
                        sx={{ fontSize: '11px' }}
                      >
                        {file.name}
                      </Typography>
                      <Typography variant="caption" color="text.secondary">
                        {(file.size / 1024).toFixed(0)} KB •{' '}
                        {uploadedAt.toLocaleString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                          hour12: true,
                        })}
                      </Typography>
                    </Box>

                    <IconButton
                      size="small"
                      onClick={(e) => handleMenuOpen(e, index)}
                    >
                      <MoreVertIcon />
                    </IconButton>
                  </Box>
                </Grid>
              ))}
            </Grid>
          )}

          {/* Error */}
          {error && (
            <Typography color="error" variant="body2" mt={2}>
              {error}
            </Typography>
          )}

          {/* Menu */}
          <Menu
            anchorEl={anchorEl}
            open={openMenu}
            onClose={handleMenuClose}
            anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
            transformOrigin={{ vertical: 'top', horizontal: 'right' }}
          >
            <MenuItem
              onClick={() => {
                downloadFile(files[selectedIndex]?.file);
                handleMenuClose();
              }}
            >
              <ListItemIcon>
                <DownloadIcon fontSize="small" />
              </ListItemIcon>
              Download
            </MenuItem>

            <MenuItem
              onClick={() => {
                removeFile(selectedIndex);
                handleMenuClose();
              }}
            >
              <ListItemIcon>
                <DeleteIcon fontSize="small" color="error" />
              </ListItemIcon>
              Delete
            </MenuItem>
            <MenuItem onClick={handleRemarkOpen}>
              <ListItemIcon>
                <Edit fontSize="small" />
              </ListItemIcon>
              Add / Edit Remark
            </MenuItem>
          </Menu>
        </DialogContent>
      </Dialog>
      <Dialog
        open={remarkOpen}
        onClose={() => setRemarkOpen(false)}
        maxWidth="xs"
        fullWidth
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            px: 2,
            py: 1,
            background: 'linear-gradient(90deg, #0f2027, #203a43, #2c5364)',
            borderBottom: '1px solid #1c3d4f',
          }}
        >
          <Typography
            variant="h6"
            sx={{ color: '#fff', fontSize: 10, fontWeight: 500 }}
          >
            Remark
          </Typography>

          <Box sx={{ display: 'flex', gap: 1 }}>
            <IconButton
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,0.08)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
              }}
              onClick={() => setRemarkOpen(false)}
            >
              <CloseIcon sx={{ color: '#ff6b6b', fontSize: 10 }} />
            </IconButton>
            <IconButton
              size="small"
              sx={{
                bgcolor: 'rgba(255,255,255,0.08)',
                '&:hover': { bgcolor: 'rgba(255,255,255,0.2)' },
              }}
              onClick={handleRemarkSave}
            >
              <Check sx={{ color: '#4cd137', fontSize: 10 }} />
            </IconButton>
          </Box>
        </DialogTitle>
        <DialogContent>
          <TextField
            autoFocus
            margin="dense"
            label="Remark"
            type="text"
            fullWidth
            value={remarkValue}
            onChange={(e) => setRemarkValue(e.target.value)}
          />
        </DialogContent>
      </Dialog>
    </>
  );
}
