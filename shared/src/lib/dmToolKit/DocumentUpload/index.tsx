import React, { useState } from "react";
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
  Paper,
} from "@mui/material";
import {
  MoreVert as MoreVertIcon,
  Close as CloseIcon,
  Check,
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon,
  Download as DownloadIcon,
  Edit,
  Description,
} from "@mui/icons-material";
import { useDropzone, FileRejection } from "react-dropzone";

/* ------------------------------------------------------------------ */
/* Types */
/* ------------------------------------------------------------------ */

interface UploadedFile {
  file: File;
  uploadedAt: Date;
  remark: string;
}

interface DocumentUploadModalProps {
  open: boolean;
  onClose: () => void;
}

/* ------------------------------------------------------------------ */

const MAX_SIZE = 5 * 1024 * 1024; // 5MB

const ALLOWED_TYPES: string[] = [
  "application/pdf",
  "application/msword",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "application/vnd.ms-excel",
  "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  "text/plain",
];

/* ------------------------------------------------------------------ */

function DocumentUploadModal({ open, onClose }: DocumentUploadModalProps) {
  const [files, setFiles] = useState<UploadedFile[]>([]);
  const [error, setError] = useState<string>("");
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [selectedIndex, setSelectedIndex] = useState<number | null>(null);
  const [remarkOpen, setRemarkOpen] = useState<boolean>(false);
  const [remarkValue, setRemarkValue] = useState<string>("");

  const openMenu = Boolean(anchorEl);

  /* ------------------------------------------------------------------ */
  /* Handlers */
  /* ------------------------------------------------------------------ */

  const handleMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    index: number
  ): void => {
    setAnchorEl(event.currentTarget);
    setSelectedIndex(index);
  };

  const handleMenuClose = (): void => {
    setAnchorEl(null);
  };

  const onDrop = (
    acceptedFiles: File[],
    fileRejections: FileRejection[]
  ): void => {
    setError("");

    if (fileRejections.length > 0) {
      setError("Invalid file type or size exceeded (Max 5MB)");
      return;
    }

    const filesWithMeta: UploadedFile[] = acceptedFiles.map((file) => ({
      file,
      uploadedAt: new Date(),
      remark: "",
    }));

    setFiles((prev) => [...prev, ...filesWithMeta]);
  };

  const handleRemarkOpen = (): void => {
    if (selectedIndex === null) return;
    setRemarkValue(files[selectedIndex]?.remark ?? "");
    setRemarkOpen(true);
    handleMenuClose();
  };

  const handleRemarkSave = (): void => {
    if (selectedIndex === null) return;

    setFiles((prev) =>
      prev.map((item, index) =>
        index === selectedIndex ? { ...item, remark: remarkValue } : item
      )
    );

    setRemarkOpen(false);
  };

  const removeFile = (index: number): void => {
    setFiles((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSave = (): void => {
    if (files.length === 0) {
      setError("Please upload at least one document");
      return;
    }

    console.log("Files ready for API 👉", files);
    onClose();
  };

  const downloadFile = (file: File): void => {
    const url = URL.createObjectURL(file);
    const a = document.createElement("a");
    a.href = url;
    a.download = file.name;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  /* ------------------------------------------------------------------ */
  /* Dropzone */
  /* ------------------------------------------------------------------ */

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    multiple: true,
    maxSize: MAX_SIZE,
    accept: ALLOWED_TYPES.reduce<Record<string, string[]>>((acc, type) => {
      acc[type] = [];
      return acc;
    }, {}),
    onDrop,
  });

  /* ------------------------------------------------------------------ */

  return (
    <>
      <Dialog open={open} maxWidth="sm" fullWidth>
        <DialogTitle sx={{ display: "flex", justifyContent: "space-between" }}>
          <Typography fontSize={16} fontWeight={500}>
            Upload Documents
          </Typography>

          <Box>
            <IconButton size="small" onClick={onClose}>
              <CloseIcon color="error" />
            </IconButton>
            <IconButton size="small" onClick={handleSave}>
              <Check color="success" />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          {/* Dropzone */}
          <Box
            {...getRootProps()}
            sx={{
              border: "2px dashed #ccc",
              p: 4,
              textAlign: "center",
              cursor: "pointer",
              bgcolor: isDragActive ? "#f5f5f5" : "#fafafa",
            }}
          >
            <input {...getInputProps()} />
            <CloudUploadIcon fontSize="large" />
            <Typography>Drag & drop or Browse</Typography>
          </Box>

          {/* File List */}
          {files.length > 0 && (
            <Grid container spacing={2} mt={2}>
              {files.map(({ file, uploadedAt, remark }, index) => (
                <Grid item xs={12} sm={6} key={index}>
                  <Box
                    sx={{
                      border: "1px solid #ddd",
                      borderRadius: 1,
                      p: 1.5,
                      display: "flex",
                      justifyContent: "space-between",
                    }}
                  >
                    <Box>
                      <Typography fontSize={11} noWrap>
                        {file.name}
                      </Typography>
                      <Typography variant="caption">
                        {(file.size / 1024).toFixed(0)} KB •{" "}
                        {uploadedAt.toLocaleString("en-IN")}
                      </Typography>
                      <Typography fontSize={11}>
                        {remark ? `Remark: ${remark}` : " "}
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

          {error && (
            <Typography color="error" mt={2}>
              {error}
            </Typography>
          )}

          {/* Menu */}
          <Menu anchorEl={anchorEl} open={openMenu} onClose={handleMenuClose}>
            <MenuItem
              onClick={() => {
                if (selectedIndex !== null) {
                  downloadFile(files[selectedIndex].file);
                }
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
                if (selectedIndex !== null) {
                  removeFile(selectedIndex);
                }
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
              Remark
            </MenuItem>
          </Menu>
        </DialogContent>
      </Dialog>

      {/* Remark Dialog */}
      <Dialog open={remarkOpen} onClose={() => setRemarkOpen(false)} maxWidth="xs" fullWidth>
        <DialogTitle>Remark</DialogTitle>
        <DialogContent>
          <Paper sx={{ p: 2, mt: 2 }}>
            <Box display="flex" alignItems="center" mb={1}>
              <Description sx={{ mr: 1 }} />
              <Typography fontWeight={600}>Document Remark</Typography>
            </Box>

            <TextField
              fullWidth
              size="small"
              label="Remark"
              value={remarkValue}
              onChange={(e) => setRemarkValue(e.target.value)}
            />
          </Paper>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default DocumentUploadModal;
