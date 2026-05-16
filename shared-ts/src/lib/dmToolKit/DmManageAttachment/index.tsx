// DmManageAttachment.tsx
import React, { useState, useEffect, useCallback } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Typography,
  Box,
  Grid,
  Paper,
  IconButton,
  Chip,
  CircularProgress,
  Alert,
  Tooltip,
  Divider,
  TextField,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  ListItemSecondaryAction,
  Dialog as MuiDialog,
  DialogTitle as MuiDialogTitle,
  DialogContent as MuiDialogContent,
  DialogActions as MuiDialogActions,
  Menu,
  MenuItem,
} from '@mui/material';
import {
  Close as CloseIcon,
  AttachFile as AttachFileIcon,
  CloudUpload as CloudUploadIcon,
  Delete as DeleteIcon,
  Visibility as VisibilityIcon,
  Download as DownloadIcon,
  CheckCircle as CheckCircleIcon,
  Error as ErrorIcon,
  Description as DescriptionIcon,
  PictureAsPdf as PdfIcon,
  Image as ImageIcon,
  InsertDriveFile as FileIcon,
  OpenInNew as OpenInNewIcon,
  Edit as EditIcon,
  MoreVert as MoreVertIcon,
} from '@mui/icons-material';
import { styled } from '@mui/material/styles';
import showToast from '../../utils/toastConfig';

// import { saveApi, getApi } from '../../../services/BankAccountDetails/api';

// Types
export interface AttachmentRule {
  ruleCode: string;
  description: string;
  fileType: string;
  filters: string;
  size: string;
}

export interface AttachmentRecord {
  fileLink: string;
  docId: string;
  sno: string;
  ruleCode: string;
  fileType: string;
  fileName: string;
  fileSize: string;
  remarks: string;
  tempDocId: string | null;
  sessionId: string | null;
  u_Name: string | null;
  u_EntDt: string | null;
  transferDt: string | null;
}

export interface AttachmentFile {
  file: File;
  preview?: string;
  progress?: number;
  status?: 'uploading' | 'success' | 'error';
}

interface ApiConfig {
  headers?: Record<string, string>;
}

interface DmManageAttachmentProps {
  open: boolean;
  onClose: () => void;
  attachmentRules: AttachmentRule[];
  config: ApiConfig;
  subCode: string;
  sno: string;
  title?: string;
  mode?: 'view' | 'edit';
  getApi: any;
  saveApi: any;
  deleteApi: any;
  viewApi: any;
  remarkApi: any;
}

// Styled Components
const StyledDialog = styled(Dialog)(({ theme }) => ({
  '& .MuiDialog-paper': {
    borderRadius: 12,
    maxWidth: 900,
    width: '95vw',
    maxHeight: '90vh',
    overflow: 'hidden',
  },
}));

const StyledDialogTitle = styled(DialogTitle)(({ theme }) => ({
  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
  color: 'white',
  padding: theme.spacing(2, 3),
  '& .MuiTypography-root': {
    fontWeight: 600,
    fontSize: '1.25rem',
  },
}));

const RuleCard = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2.5),
  borderRadius: 10,
  border: `1px solid ${theme.palette.divider}`,
  transition: 'all 0.3s ease',
  '&:hover': {
    boxShadow: '0 6px 20px rgba(0,0,0,0.1)',
    transform: 'translateY(-2px)',
    borderColor: theme.palette.primary.main,
  },
}));

const UploadZone = styled(Box)(({ theme }) => ({
  border: `2px dashed ${theme.palette.primary.main}`,
  borderRadius: 8,
  padding: theme.spacing(3),
  textAlign: 'center',
  cursor: 'pointer',
  transition: 'all 0.3s ease',
  backgroundColor: 'rgba(102, 126, 234, 0.05)',
  '&:hover': {
    backgroundColor: 'rgba(102, 126, 234, 0.1)',
    borderColor: theme.palette.primary.dark,
  },
  '&.drag-active': {
    backgroundColor: 'rgba(102, 126, 234, 0.2)',
    borderColor: theme.palette.success.main,
  },
}));

const FilePreview = styled(Paper)(({ theme }) => ({
  padding: theme.spacing(2),
  marginTop: theme.spacing(2),
  borderRadius: 8,
  border: `1px solid ${theme.palette.divider}`,
  backgroundColor: theme.palette.background.paper,
}));

const DmManageAttachment: React.FC<DmManageAttachmentProps> = ({
  open,
  onClose,
  attachmentRules,
  config,
  subCode,
  sno,
  title = 'Manage Attachments',
  mode = 'edit',
  getApi,
  saveApi,
  deleteApi,
  viewApi,
  remarkApi,
}) => {
  const [selectedRule, setSelectedRule] = useState<AttachmentRule | null>(null);
  const [attachments, setAttachments] = useState<AttachmentRecord[]>([]);
  const [files, setFiles] = useState<AttachmentFile[]>([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [dragActive, setDragActive] = useState(false);
  const [remarks, setRemarks] = useState('');
  const [progress, setProgress] = useState(0);
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [attachmentToDelete, setAttachmentToDelete] =
    useState<AttachmentRecord | null>(null);
  const [deleting, setDeleting] = useState(false);
  const [viewing, setViewing] = useState(false);
  const [downloading, setDownloading] = useState(false);
  const [remarkDialogOpen, setRemarkDialogOpen] = useState(false);
  const [currentRemark, setCurrentRemark] = useState('');
  const [attachmentForRemark, setAttachmentForRemark] =
    useState<AttachmentRecord | null>(null);
  const [updatingRemark, setUpdatingRemark] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuAnchor, setMobileMenuAnchor] = useState<null | HTMLElement>(
    null
  );
  const [selectedAttachmentForMenu, setSelectedAttachmentForMenu] =
    useState<AttachmentRecord | null>(null);
  useEffect(() => {
    const checkMobile = () => {
      setIsMobile(window.innerWidth < 768);
    };

    checkMobile();
    window.addEventListener('resize', checkMobile);

    return () => window.removeEventListener('resize', checkMobile);
  }, []);
  // Convert attachmentRules from object to array if needed
  // const processedRules = React.useMemo(() => {
  //   if (Array.isArray(attachmentRules)) {
  //     return attachmentRules;
  //   } else if (attachmentRules && typeof attachmentRules === 'object') {
  //     // Convert object with numeric keys to array
  //     return Object.values(attachmentRules);
  //   }
  //   return [];
  // }, [attachmentRules]);

  // Fetch attachments when dialog opens or selected rule changes
  useEffect(() => {
    if (open && selectedRule && subCode && sno) {
      fetchAttachments();
    }
  }, [open, selectedRule, subCode, sno]);

  const fetchAttachments = async () => {
    if (!selectedRule) {
      // console.log('iffselectR');
      return;
    } else {
      // console.log('elseseeee', selectedRule);
    }

    setLoading(true);
    try {
      const response = await getApi(
        subCode,
        selectedRule.ruleCode,
        sno,
        config
      );

      if (response && Array.isArray(response)) {
        setAttachments(response);
      }
      return;
    } catch (error) {
      console.error('Error fetching attachments:', error);
      showToast('error', 'Failed to fetch attachments');
    } finally {
      setLoading(false);
    }
  };

  // Handle delete attachment
  const handleDeleteClick = (attachment: AttachmentRecord) => {
    setAttachmentToDelete(attachment);
    setDeleteConfirmOpen(true);
  };

  const handleDeleteConfirm = async () => {
    if (!attachmentToDelete || !deleteApi) return;

    setDeleting(true);
    try {
      const params = {
        fileLink: attachmentToDelete.fileLink,
        ruleCode: attachmentToDelete.ruleCode,
      };

      const response = await deleteApi(params, config);

      if (response?.status === 'success') {
        showToast('success', 'Attachment deleted successfully');

        // Remove the deleted attachment from the list
        setAttachments((prev) =>
          prev.filter(
            (att) =>
              !(
                att.fileLink === attachmentToDelete.fileLink &&
                att.ruleCode === attachmentToDelete.ruleCode
              )
          )
        );
      } else {
        showToast('error', 'Failed to delete attachment');
      }
    } catch (error) {
      console.error('Error deleting attachment:', error);
      showToast('error', 'Error deleting attachment');
    } finally {
      setDeleting(false);
      setDeleteConfirmOpen(false);
      setAttachmentToDelete(null);
    }
  };

  const handleDeleteCancel = () => {
    setDeleteConfirmOpen(false);
    setAttachmentToDelete(null);
  };

  const handleRuleSelect = (rule: AttachmentRule) => {
    setSelectedRule(rule);
    setFiles([]);
    setRemarks('');
  };

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    if (!event.target.files || !selectedRule) return;

    const newFiles = Array.from(event.target.files).map((file) => ({
      file,
      preview: file.type.startsWith('image/')
        ? URL.createObjectURL(file)
        : undefined,
      status: 'uploading' as const,
    }));

    setFiles((prev) => [...prev, ...newFiles]);
    processFiles(newFiles);
  };

  const handleDrag = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setDragActive(false);

      if (!selectedRule) {
        showToast('warning', 'Please select an attachment type first');
        return;
      }

      if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
        const newFiles = Array.from(e.dataTransfer.files).map((file) => ({
          file,
          preview: file.type.startsWith('image/')
            ? URL.createObjectURL(file)
            : undefined,
          status: 'uploading' as const,
        }));

        setFiles((prev) => [...prev, ...newFiles]);
        processFiles(newFiles);
      }
    },
    [selectedRule]
  );

  const validateFile = (file: File, rule: AttachmentRule): boolean => {
    const maxSize = parseInt(rule.size) * 1024; // Convert KB to bytes
    const allowedExtensions = rule.filters
      .split(',')
      .map((ext) => ext.trim().toLowerCase());
    const fileExtension = file.name.split('.').pop()?.toLowerCase();
    const fileType = file.type;

    // Check file size
    if (file.size > maxSize) {
      showToast(
        'error',
        `File size exceeds maximum allowed size (${rule.size} KB)`
      );
      return false;
    }

    // Check file extension
    if (fileExtension && !allowedExtensions.includes(fileExtension)) {
      showToast(
        'error',
        `File type not allowed. Allowed types: ${rule.filters}`
      );
      return false;
    }

    // Check file type based on rule fileType
    if (rule.fileType === 'Documents' && !fileType.includes('application')) {
      showToast('warning', 'Please upload document files');
      return false;
    }

    if (rule.fileType === 'Snapshot' && !fileType.startsWith('image/')) {
      showToast('warning', 'Please upload image files');
      return false;
    }

    return true;
  };

  const processFiles = async (filesToProcess: AttachmentFile[]) => {
    if (!selectedRule) return;

    setUploading(true);

    // Create initial status for all new files
    const initialFiles = filesToProcess.map((file) => ({
      ...file,
      status: 'uploading' as const,
    }));

    // Add new files to the state
    setFiles((prev) => [...prev, ...initialFiles]);

    const currentFiles = [...files, ...initialFiles];
    let fileIndex = files.length; // Start index for new files

    for (let i = 0; i < filesToProcess.length; i++) {
      const fileObj = filesToProcess[i];
      const currentFileIndex = fileIndex + i;

      // Validate file
      if (!validateFile(fileObj.file, selectedRule)) {
        // Update status for this specific file
        setFiles((prev) =>
          prev.map((file, idx) =>
            idx === currentFileIndex ? { ...file, status: 'error' } : file
          )
        );
        continue;
      }

      try {
        // Create form data
        const formData = new FormData();
        formData.append('file', fileObj.file);
        formData.append('fileType', selectedRule.fileType);
        formData.append('remark', remarks || '');
        formData.append('sno', sno);
        formData.append('ruleCode', selectedRule.ruleCode);
        formData.append('subCode', subCode);

        // Simulate upload progress
        const interval = setInterval(() => {
          setProgress((prev) => {
            if (prev >= 90) {
              clearInterval(interval);
              return 90;
            }
            return prev + 10;
          });
        }, 200);

        // Upload file
        const response = await saveApi(formData, config);
       

        clearInterval(interval);
        setProgress(100);

        if (response?.status === 'success') {
          // Update status for this specific file
          setFiles((prev) =>
            prev.map((file, idx) =>
              idx === currentFileIndex ? { ...file, status: 'success' } : file
            )
          );

          showToast(
            'success',
            `File "${fileObj.file.name}" uploaded successfully`
          );

          // Refresh attachments list
          await fetchAttachments();
        } else {
          setFiles((prev) =>
            prev.map((file, idx) =>
              idx === currentFileIndex ? { ...file, status: 'error' } : file
            )
          );
          showToast('error', `Failed to upload "${fileObj.file.name}"`);
        }
      } catch (error) {
        setFiles((prev) =>
          prev.map((file, idx) =>
            idx === currentFileIndex ? { ...file, status: 'error' } : file
          )
        );
        console.error('Upload error:', error);
        showToast('error', `Error uploading "${fileObj.file.name}"`);
      }
    }

    setUploading(false);
    setProgress(0);
  };

  const handleRemoveFile = (index: number) => {
    const updatedFiles = files.filter((_, i) => i !== index);
    setFiles(updatedFiles);
  };

  const getFileIcon = (fileName: string) => {
    const ext = fileName.split('.').pop()?.toLowerCase();

    if (ext === 'pdf') return <PdfIcon color="error" />;
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(ext || ''))
      return <ImageIcon color="primary" />;
    return <FileIcon />;
  };

  const formatFileSize = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleClose = () => {
    // Clean up object URLs
    files.forEach((file) => {
      if (file.preview) {
        URL.revokeObjectURL(file.preview);
      }
    });

    setSelectedRule(null);
    setFiles([]);
    setAttachments([]);
    setRemarks('');
    onClose();
  };

  // Handle view attachment
  const handleViewAttachment = async (attachment: AttachmentRecord) => {
    if (!viewApi) return;

    setViewing(true);
    try {
      const queryParams = {
        fileLink: attachment.fileLink,
        ruleCode: attachment.ruleCode,
      };

      const response = await viewApi(queryParams, config);

      if (response?.data) {
        let base64Data = response.data;
        const fileType = response?.fileType || 'application/pdf';

        // Ensure base64 data has proper prefix
        if (!base64Data.startsWith('data:')) {
          base64Data = `data:${fileType};base64,${base64Data}`;
        }

        // Open in new tab
        const newWindow = window.open();
        if (newWindow) {
          newWindow.document.write(`
          <html>
            <head>
              <title>${attachment.fileName}</title>
              <style>
                body { margin: 0; padding: 0; display: flex; justify-content: center; align-items: center; height: 100vh; background: #f5f5f5; }
                .container { max-width: 90%; max-height: 90vh; }
                img, embed, iframe { max-width: 100%; max-height: 90vh; }
                .pdf-viewer { width: 100%; height: 90vh; border: none; }
              </style>
            </head>
            <body>
              <div class="container">
                ${
                  fileType.includes('image')
                    ? `<img src="${base64Data}" alt="${attachment.fileName}" />`
                    : fileType.includes('pdf')
                    ? `<embed src="${base64Data}" type="application/pdf" class="pdf-viewer" />`
                    : `<iframe src="${base64Data}" class="pdf-viewer"></iframe>`
                }
              </div>
            </body>
          </html>
        `);
        }
      }
    } catch (error) {
      console.error('Error viewing attachment:', error);
      showToast('error', 'Failed to view attachment');
    } finally {
      setViewing(false);
    }
  };

  // Handle download attachment
  const handleDownloadAttachment = async (attachment: AttachmentRecord) => {
    if (!viewApi) return;

    setDownloading(true);
    try {
      const queryParams = {
        fileLink: attachment.fileLink,
        ruleCode: attachment.ruleCode,
      };

      const response = await viewApi(queryParams, config);

      if (response?.data) {
        const base64Data = response.data;
        const fileType = response?.fileType || 'application/octet-stream';
        const fileName = attachment.fileName;

        // Convert base64 to blob
        const byteCharacters = atob(base64Data);
        const byteNumbers = new Array(byteCharacters.length);
        for (let i = 0; i < byteCharacters.length; i++) {
          byteNumbers[i] = byteCharacters.charCodeAt(i);
        }
        const byteArray = new Uint8Array(byteNumbers);
        const blob = new Blob([byteArray], { type: fileType });

        // Create download link
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);

        showToast('success', `${fileName} downloaded successfully`);
      }
    } catch (error) {
      console.error('Error downloading attachment:', error);
      showToast('error', 'Failed to download attachment');
    } finally {
      setDownloading(false);
    }
  };

  // Handle remark dialog open
  const handleRemarkClick = (attachment: AttachmentRecord) => {
    setAttachmentForRemark(attachment);
    setCurrentRemark(attachment.remarks || '');
    setRemarkDialogOpen(true);
  };

  // Handle remark update
  const handleRemarkSubmit = async () => {
    if (!attachmentForRemark || !remarkApi || !currentRemark.trim()) return;

    setUpdatingRemark(true);
    try {
      const params = {
        fileLink: attachmentForRemark.fileLink,
        remark: currentRemark.trim(),
      };

      const response = await remarkApi(params, config);

      if (response?.status === 'success') {
        showToast('success', 'Remark updated successfully');

        // Update attachment in list
        setAttachments((prev) =>
          prev.map((att) =>
            att.fileLink === attachmentForRemark.fileLink
              ? { ...att, remarks: currentRemark.trim() }
              : att
          )
        );

        setRemarkDialogOpen(false);
        setAttachmentForRemark(null);
      } else {
        showToast('error', 'Failed to update remark');
      }
    } catch (error) {
      console.error('Error updating remark:', error);
      showToast('error', 'Error updating remark');
    } finally {
      setUpdatingRemark(false);
    }
  };

  // Handle remark cancel
  const handleRemarkCancel = () => {
    setRemarkDialogOpen(false);
    setAttachmentForRemark(null);
    setCurrentRemark('');
  };

  // Handle mobile menu open
  const handleMobileMenuOpen = (
    event: React.MouseEvent<HTMLElement>,
    attachment: AttachmentRecord
  ) => {
    setMobileMenuAnchor(event.currentTarget);
    setSelectedAttachmentForMenu(attachment);
  };

  // Handle mobile menu close
  const handleMobileMenuClose = () => {
    setMobileMenuAnchor(null);
    setSelectedAttachmentForMenu(null);
  };

  // Handle mobile menu item click
  const handleMobileMenuItemClick = (action: string) => {
    if (!selectedAttachmentForMenu) return;

    switch (action) {
      case 'view':
        handleViewAttachment(selectedAttachmentForMenu);
        break;
      case 'download':
        handleDownloadAttachment(selectedAttachmentForMenu);
        break;
      case 'remark':
        handleRemarkClick(selectedAttachmentForMenu);
        break;
      case 'delete':
        handleDeleteClick(selectedAttachmentForMenu);
        break;
    }

    handleMobileMenuClose();
  };
  return (
    <>
      <StyledDialog open={open} onClose={handleClose} maxWidth="lg">
        <StyledDialogTitle>
          <Box
            display="flex"
            alignItems="center"
            justifyContent="space-between"
          >
            <Typography variant="h6">{title}</Typography>
            <IconButton
              onClick={handleClose}
              size="small"
              sx={{ color: 'white' }}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </StyledDialogTitle>

        <DialogContent sx={{ p: 0 }}>
          <Grid container sx={{ height: 'calc(90vh - 140px)' }}>
            {/* Left Panel - Attachment Rules */}
            <Grid
              item
              xs={12}
              md={4}
              sx={{ borderRight: 1, borderColor: 'divider' }}
            >
              <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
                <Typography
                  variant="subtitle1"
                  fontWeight={600}
                  gutterBottom
                  color="primary"
                >
                  Attachment Types
                </Typography>
                <Typography variant="body2" color="text.secondary" paragraph>
                  Select a document type to manage attachments
                </Typography>

                <Grid container spacing={2}>
                  {attachmentRules.map((rule) => (
                    <Grid item xs={12} key={rule.ruleCode}>
                      <RuleCard
                        onClick={() => handleRuleSelect(rule)}
                        sx={{
                          cursor: 'pointer',
                          backgroundColor:
                            selectedRule?.ruleCode === rule.ruleCode
                              ? 'rgba(102, 126, 234, 0.1)'
                              : 'inherit',
                          borderColor:
                            selectedRule?.ruleCode === rule.ruleCode
                              ? 'primary.main'
                              : 'divider',
                        }}
                      >
                        <Box display="flex" alignItems="flex-start">
                          <Box sx={{ mr: 2, mt: 0.5 }}>
                            <AttachFileIcon color="primary" />
                          </Box>
                          <Box flex={1}>
                            <Typography
                              variant="subtitle2"
                              fontWeight={600}
                              gutterBottom
                            >
                              {rule.description}
                            </Typography>
                            <Typography
                              variant="caption"
                              color="text.secondary"
                              display="block"
                            >
                              Code: {rule.ruleCode}
                            </Typography>
                            {/* <Box display="flex" flexWrap="wrap" gap={1} mt={1}>
                              <Chip
                                label={rule.fileType}
                                size="small"
                                variant="outlined"
                                color="primary"
                              />
                              <Chip
                                label={`Max: ${rule.size} KB`}
                                size="small"
                                variant="outlined"
                                color="secondary"
                              />
                              <Chip
                                label={rule.filters}
                                size="small"
                                variant="outlined"
                              />
                            </Box> */}
                          </Box>
                          {attachments.some(
                            (att) => att.ruleCode === rule.ruleCode
                          ) && (
                            <Chip
                              label={`${
                                attachments.filter(
                                  (att) => att.ruleCode === rule.ruleCode
                                ).length
                              }`}
                              size="small"
                              color="primary"
                              sx={{ ml: 1 }}
                            />
                          )}
                        </Box>
                      </RuleCard>
                    </Grid>
                  ))}
                </Grid>
              </Box>
            </Grid>

            {/* Right Panel - File Management */}
            <Grid item xs={12} md={8}>
              <Box sx={{ p: 3, height: '100%', overflow: 'auto' }}>
                {selectedRule ? (
                  <>
                    {/* Rule Details */}
                    <Paper
                      elevation={0}
                      sx={{ p: 2, mb: 3, bgcolor: 'background.default' }}
                    >
                      <Typography variant="h6" gutterBottom>
                        {selectedRule.description}
                      </Typography>
                      <Grid container spacing={2}>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary">
                            File Type
                          </Typography>
                          <Typography variant="body2">
                            {selectedRule.fileType}
                          </Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary">
                            Max Size
                          </Typography>
                          <Typography variant="body2">
                            {selectedRule.size} KB
                          </Typography>
                        </Grid>
                        <Grid item xs={6} sm={3}>
                          <Typography variant="caption" color="text.secondary">
                            Allowed Formats
                          </Typography>
                          <Typography variant="body2">
                            {selectedRule.filters}
                          </Typography>
                        </Grid>
                      </Grid>
                    </Paper>

                    <Divider sx={{ my: 2 }} />

                    {/* Upload Section */}
                    {mode === 'edit' && (
                      <Box sx={{ mb: 3 }}>
                        <Typography
                          variant="subtitle2"
                          fontWeight={600}
                          gutterBottom
                        >
                          Upload Files
                        </Typography>
                        <UploadZone
                          className={dragActive ? 'drag-active' : ''}
                          onDragEnter={handleDrag}
                          onDragLeave={handleDrag}
                          onDragOver={handleDrag}
                          onDrop={handleDrop}
                          onClick={() =>
                            document.getElementById('file-input')?.click()
                          }
                        >
                          <input
                            id="file-input"
                            type="file"
                            multiple
                            accept={selectedRule.filters
                              .split(',')
                              .map((ext) => `.${ext}`)
                              .join(',')}
                            onChange={handleFileSelect}
                            style={{ display: 'none' }}
                          />
                          <CloudUploadIcon
                            sx={{
                              fontSize: 48,
                              color: 'primary.main',
                              mb: 2,
                            }}
                          />
                          <Typography variant="body1" gutterBottom>
                            Drag & drop files here or click to browse
                          </Typography>
                          <Typography variant="caption" color="text.secondary">
                            Supported formats: {selectedRule.filters} | Max
                            size: {selectedRule.size} KB
                          </Typography>
                        </UploadZone>
                      </Box>
                    )}

                    {/* Existing Attachments */}
                    <Box sx={{ mt: 3 }}>
                      <Typography
                        variant="subtitle2"
                        fontWeight={600}
                        gutterBottom
                      >
                        Existing Attachments (
                        {
                          attachments.filter(
                            (att) => att.ruleCode === selectedRule.ruleCode
                          ).length
                        }
                        )
                      </Typography>
                      {loading ? (
                        <Box display="flex" justifyContent="center" p={3}>
                          <CircularProgress />
                        </Box>
                      ) : attachments.filter(
                          (att) => att.ruleCode === selectedRule.ruleCode
                        ).length > 0 ? (
                        <List dense>
                          {attachments
                            .filter(
                              (att) => att.ruleCode === selectedRule.ruleCode
                            )
                            .map((attachment, index) => (
                              <ListItem
                                key={index}
                                divider={index < attachments.length - 1}
                                sx={{
                                  '&:hover': {
                                    backgroundColor: 'action.hover',
                                  },
                                  borderRadius: 1,
                                }}
                              >
                                <ListItemIcon>
                                  {getFileIcon(attachment.fileName)}
                                </ListItemIcon>
                                <ListItemText
                                  primary={
                                    <Typography
                                      variant="body2"
                                      fontWeight={500}
                                    >
                                      {attachment.fileName}
                                    </Typography>
                                  }
                                  secondary={
                                    <>
                                      <Typography
                                        variant="caption"
                                        display="block"
                                      >
                                        Size:{' '}
                                        {formatFileSize(
                                          parseInt(attachment.fileSize)
                                        )}
                                      </Typography>
                                      {attachment.remarks && (
                                        <Typography
                                          variant="caption"
                                          display="block"
                                          color="text.secondary"
                                        >
                                          Remarks: {attachment.remarks}
                                        </Typography>
                                      )}
                                      <Typography
                                        variant="caption"
                                        display="block"
                                        color="text.secondary"
                                      >
                                        Uploaded:{' '}
                                        {attachment.u_EntDt
                                          ? new Date(
                                              attachment.u_EntDt
                                            ).toLocaleDateString()
                                          : 'N/A'}
                                      </Typography>
                                    </>
                                  }
                                />
                                <ListItemSecondaryAction>
                                  {isMobile ? (
                                    <>
                                      <IconButton
                                        size="small"
                                        onClick={(e) =>
                                          handleMobileMenuOpen(e, attachment)
                                        }
                                      >
                                        <MoreVertIcon />
                                      </IconButton>
                                      <Menu
                                        anchorEl={mobileMenuAnchor}
                                        open={Boolean(
                                          mobileMenuAnchor &&
                                            selectedAttachmentForMenu?.fileLink ===
                                              attachment.fileLink
                                        )}
                                        onClose={handleMobileMenuClose}
                                        anchorOrigin={{
                                          vertical: 'bottom',
                                          horizontal: 'right',
                                        }}
                                        transformOrigin={{
                                          vertical: 'top',
                                          horizontal: 'right',
                                        }}
                                      >
                                        <MenuItem
                                          onClick={() =>
                                            handleMobileMenuItemClick('view')
                                          }
                                        >
                                          <ListItemIcon>
                                            <OpenInNewIcon fontSize="small" />
                                          </ListItemIcon>
                                          <ListItemText>View</ListItemText>
                                        </MenuItem>
                                        <MenuItem
                                          onClick={() =>
                                            handleMobileMenuItemClick(
                                              'download'
                                            )
                                          }
                                        >
                                          <ListItemIcon>
                                            <DownloadIcon fontSize="small" />
                                          </ListItemIcon>
                                          <ListItemText>Download</ListItemText>
                                        </MenuItem>
                                        <MenuItem
                                          onClick={() =>
                                            handleMobileMenuItemClick('remark')
                                          }
                                        >
                                          <ListItemIcon>
                                            <EditIcon fontSize="small" />
                                          </ListItemIcon>
                                          <ListItemText>
                                            Add Remark
                                          </ListItemText>
                                        </MenuItem>
                                        {mode === 'edit' && (
                                          <MenuItem
                                            onClick={() =>
                                              handleMobileMenuItemClick(
                                                'delete'
                                              )
                                            }
                                            sx={{ color: 'error.main' }}
                                          >
                                            <ListItemIcon>
                                              <DeleteIcon
                                                fontSize="small"
                                                color="error"
                                              />
                                            </ListItemIcon>
                                            <ListItemText>Delete</ListItemText>
                                          </MenuItem>
                                        )}
                                      </Menu>
                                    </>
                                  ) : (
                                    <>
                                      <Tooltip title="View">
                                        <IconButton
                                          size="small"
                                          sx={{ mr: 1 }}
                                          onClick={() =>
                                            handleViewAttachment(attachment)
                                          }
                                          disabled={viewing}
                                        >
                                          {viewing ? (
                                            <CircularProgress size={20} />
                                          ) : (
                                            <OpenInNewIcon />
                                          )}
                                        </IconButton>
                                      </Tooltip>
                                      <Tooltip title="Download">
                                        <IconButton
                                          size="small"
                                          sx={{ mr: 1 }}
                                          onClick={() =>
                                            handleDownloadAttachment(attachment)
                                          }
                                          disabled={downloading}
                                        >
                                          {downloading ? (
                                            <CircularProgress size={20} />
                                          ) : (
                                            <DownloadIcon />
                                          )}
                                        </IconButton>
                                      </Tooltip>
                                      <Tooltip title="Add Remark">
                                        <IconButton
                                          size="small"
                                          sx={{ mr: 1 }}
                                          onClick={() =>
                                            handleRemarkClick(attachment)
                                          }
                                        >
                                          <EditIcon />
                                        </IconButton>
                                      </Tooltip>
                                      {mode === 'edit' && (
                                        <Tooltip title="Delete">
                                          <IconButton
                                            size="small"
                                            color="error"
                                            onClick={() =>
                                              handleDeleteClick(attachment)
                                            }
                                            disabled={deleting}
                                          >
                                            {deleting &&
                                            attachmentToDelete?.fileLink ===
                                              attachment.fileLink ? (
                                              <CircularProgress size={20} />
                                            ) : (
                                              <DeleteIcon />
                                            )}
                                          </IconButton>
                                        </Tooltip>
                                      )}
                                    </>
                                  )}
                                </ListItemSecondaryAction>
                              </ListItem>
                            ))}
                        </List>
                      ) : (
                        <Alert severity="info" icon={<DescriptionIcon />}>
                          No attachments found for {selectedRule.description}
                        </Alert>
                      )}
                    </Box>
                  </>
                ) : (
                  <Box
                    display="flex"
                    flexDirection="column"
                    alignItems="center"
                    justifyContent="center"
                    height="100%"
                    textAlign="center"
                  >
                    <AttachFileIcon
                      sx={{ fontSize: 64, color: 'text.disabled', mb: 2 }}
                    />
                    <Typography
                      variant="h6"
                      color="text.secondary"
                      gutterBottom
                    >
                      Select an Attachment Type
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                      Choose a document type from the left panel to view or
                      upload attachments
                    </Typography>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </DialogContent>
      </StyledDialog>

      <MuiDialog
        open={deleteConfirmOpen}
        onClose={handleDeleteCancel}
        maxWidth="sm"
        fullWidth
      >
        <MuiDialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Delete Attachment
          </Typography>
        </MuiDialogTitle>
        <MuiDialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body1" gutterBottom>
              Are you sure you want to delete the attachment:
            </Typography>
            <Typography variant="body2" color="primary" fontWeight={600}>
              {attachmentToDelete?.fileName}
            </Typography>
            <Typography
              variant="caption"
              color="text.secondary"
              display="block"
              sx={{ mt: 1 }}
            >
              This action cannot be undone.
            </Typography>
          </Box>
        </MuiDialogContent>
        <MuiDialogActions sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
          <Button
            onClick={handleDeleteCancel}
            color="inherit"
            disabled={deleting}
          >
            Cancel
          </Button>
          <Button
            onClick={handleDeleteConfirm}
            color="error"
            variant="contained"
            disabled={deleting}
            startIcon={
              deleting ? <CircularProgress size={20} /> : <DeleteIcon />
            }
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </Button>
        </MuiDialogActions>
      </MuiDialog>

      {/* Remark Dialog */}
      <MuiDialog
        open={remarkDialogOpen}
        onClose={handleRemarkCancel}
        maxWidth="sm"
        fullWidth
      >
        <MuiDialogTitle>
          <Typography variant="h6" fontWeight={600}>
            Add/Edit Remark
          </Typography>
        </MuiDialogTitle>
        <MuiDialogContent>
          <Box sx={{ mt: 2 }}>
            <Typography variant="body2" color="text.secondary" gutterBottom>
              File: <strong>{attachmentForRemark?.fileName}</strong>
            </Typography>
            <TextField
              fullWidth
              multiline
              rows={4}
              label="Remark"
              value={currentRemark}
              onChange={(e) => setCurrentRemark(e.target.value)}
              placeholder="Enter your remark here..."
              sx={{ mt: 2 }}
            />
          </Box>
        </MuiDialogContent>
        <MuiDialogActions sx={{ p: 2, borderTop: 1, borderColor: 'divider' }}>
          <Button
            onClick={handleRemarkCancel}
            color="inherit"
            disabled={updatingRemark}
          >
            Cancel
          </Button>
          <Button
            onClick={handleRemarkSubmit}
            variant="contained"
            disabled={updatingRemark || !currentRemark.trim()}
            startIcon={
              updatingRemark ? <CircularProgress size={20} /> : <EditIcon />
            }
          >
            {updatingRemark ? 'Saving...' : 'Save Remark'}
          </Button>
        </MuiDialogActions>
      </MuiDialog>
    </>
  );
};

export default DmManageAttachment;
