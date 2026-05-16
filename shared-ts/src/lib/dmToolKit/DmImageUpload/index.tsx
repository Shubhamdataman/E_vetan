import { useState, useRef, useEffect, ChangeEvent } from 'react';
import {
  Box,
  Typography,
  IconButton,
  Avatar,
  Tooltip,
} from '@mui/material';
import { PhotoCamera, Delete, Download } from '@mui/icons-material';

/* =======================
   Props Interface
======================= */
interface DmImageUploadProps {
  onImageChange: (file: File | null, previewUrl: string) => void;
  currentImage?: string;
  disabled?: boolean;
  label?: string;
  maxSize?: number; // in KB
  fileName?: string;
}

/* =======================
   Component
======================= */
function DmImageUpload({
  onImageChange,
  currentImage = '',
  disabled = false,
  label = 'Upload Photo',
  maxSize = 5 * 1024, // KB
  fileName = '',
}: DmImageUploadProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [previewUrl, setPreviewUrl] = useState<string>(currentImage);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  /* Sync preview with external image */
  useEffect(() => {
    if (currentImage !== previewUrl) {
      setPreviewUrl(currentImage);
    }
  }, [currentImage, previewUrl]);

  /* =======================
     Handlers
  ======================= */
  const handleFileSelect = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      alert('Please select an image file');
      return;
    }

    if (file.size > maxSize * 1024) {
      alert(`Image size should be less than ${maxSize}KB`);
      return;
    }

    const reader = new FileReader();
    reader.onload = (e) => {
      const imageUrl = String(e.target?.result ?? '');
      setPreviewUrl(imageUrl);
      setUploadedFile(file);
      onImageChange(file, imageUrl);
    };
    reader.readAsDataURL(file);
  };

  const handleRemoveImage = () => {
    setPreviewUrl('');
    setUploadedFile(null);
    onImageChange(null, '');

    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleClick = () => {
    if (!disabled) {
      fileInputRef.current?.click();
    }
  };

  const handleDownloadImage = () => {
    if (!previewUrl) return;

    const link = document.createElement('a');
    link.href = previewUrl;
    link.download = fileName || uploadedFile?.name || 'employee-photo';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  /* =======================
     Render
  ======================= */
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        p: 1,
        border: previewUrl ? 'none' : '2px dashed',
        borderColor: 'grey.300',
        borderRadius: 1,
        backgroundColor: previewUrl ? 'transparent' : 'grey.50',
        cursor: disabled ? 'default' : 'pointer',
        '&:hover': {
          backgroundColor: disabled ? 'grey.50' : 'grey.100',
        },
        position: 'relative',
        width: '100%',
        height: '100%',
        minHeight: 170,
      }}
      onClick={!previewUrl ? handleClick : undefined}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/*"
        hidden
        disabled={disabled}
      />

      {previewUrl ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            height: '100%',
            width: '100%',
          }}
        >
          <Avatar
            src={previewUrl}
            variant="rounded"
            sx={{
              width: 140,
              height: 140,
              border: '2px solid',
              borderColor: 'primary.main',
              mb: 1,
            }}
          />

          {!disabled && (
            <Box
              sx={{
                display: 'flex',
                gap: 0.5,
                backgroundColor: 'background.paper',
                borderRadius: 1,
                boxShadow: 1,
                p: 0.25,
              }}
            >
              <Tooltip title="Download">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownloadImage();
                  }}
                  sx={{
                    backgroundColor: 'primary.main',
                    color: 'white',
                    width: 32,
                    height: 32,
                    '&:hover': { backgroundColor: 'primary.dark' },
                  }}
                >
                  <Download fontSize="small" />
                </IconButton>
              </Tooltip>

              <Tooltip title="Remove">
                <IconButton
                  size="small"
                  onClick={(e) => {
                    e.stopPropagation();
                    handleRemoveImage();
                  }}
                  sx={{
                    backgroundColor: 'error.main',
                    color: 'white',
                    width: 32,
                    height: 32,
                    '&:hover': { backgroundColor: 'error.dark' },
                  }}
                >
                  <Delete fontSize="small" />
                </IconButton>
              </Tooltip>
            </Box>
          )}
        </Box>
      ) : (
        <Box
          sx={{
            textAlign: 'center',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
          }}
        >
          <PhotoCamera
            sx={{
              fontSize: 48,
              color: disabled ? 'grey.400' : 'primary.main',
              mb: 1,
            }}
          />
          <Typography variant="body2" fontWeight={500}>
            {label}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Click to upload image
          </Typography>
          <Typography variant="caption" color="text.secondary">
            Max size: {maxSize}KB
          </Typography>
        </Box>
      )}
    </Box>
  );
}

export default DmImageUpload;
