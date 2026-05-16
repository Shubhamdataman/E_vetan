import { useState, useRef, useEffect } from 'react';
import { Box, Typography, IconButton, Avatar, Tooltip } from '@mui/material';
import { PhotoCamera, Delete, Download } from '@mui/icons-material';

const DmImageUpload = ({ 
  onImageChange, 
  currentImage, 
  disabled = false,
  label = "Upload Photo",
  maxSize = 5 * 1024, // Default max size 5KB (changed from MB to KB)
  fileName = '', // Optional: file name for download
}) => {
  const fileInputRef = useRef(null);
  const [previewUrl, setPreviewUrl] = useState(currentImage || '');
  const [uploadedFile, setUploadedFile] = useState(null);
  
  // Update preview when currentImage changes
  useEffect(() => {
    if (currentImage !== previewUrl) {
      setPreviewUrl(currentImage || '');
    }
  }, [currentImage]);

  const handleFileSelect = (event) => {
    const file = event.target.files[0];
    if (file) {
      // Validate file type
      if (!file.type.startsWith('image/')) {
        alert('Please select an image file');
        return;
      }

      // Validate file size (maxSize is now in KB)
      if (file.size > maxSize * 1024) {
        alert(`Image size should be less than ${maxSize}KB`);
        return;
      }

      const reader = new FileReader();
      reader.onload = (e) => {
        const imageUrl = e.target.result;
        setPreviewUrl(imageUrl);
        setUploadedFile(file);
        onImageChange(file, imageUrl);
      };
      reader.readAsDataURL(file);
    }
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
    if (!disabled && fileInputRef.current) {
      fileInputRef.current.click();
    }
  };

  // Download image function
  const handleDownloadImage = () => {
    if (!previewUrl) return;

    // Create a temporary anchor element
    const link = document.createElement('a');
    link.href = previewUrl;
    
    // Set the download filename
    const downloadFileName = fileName || uploadedFile?.name || 'employee-photo';
    link.download = downloadFileName;
    
    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <Box 
      sx={{ 
        display: 'flex', 
        flexDirection: 'column', 
        alignItems: 'center',
        justifyContent: 'center', // Center content vertically
        p: 1, // Reduced padding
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
        height: '100%', // Take full height of parent
        minHeight: 170, // Increased minimum height
      }}
      onClick={!previewUrl ? handleClick : undefined}
    >
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileSelect}
        accept="image/*"
        style={{ display: 'none' }}
        disabled={disabled}
      />
      
      {previewUrl ? (
        <Box sx={{ 
          position: 'relative', 
          display: 'flex', 
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          height: '100%',
          width: '100%',
        }}>
          {/* Larger image display */}
          <Avatar
            src={previewUrl}
            sx={{
              width: 140, // Increased from 120
              height: 140, // Increased from 120
              border: '2px solid',
              borderColor: 'primary.main',
              mb: 1, // Add margin bottom for buttons
            }}
            variant="rounded"
          />
          
          {/* Compact action buttons container */}
          <Box
            sx={{
              display: 'flex',
              gap: 0.5,
              justifyContent: 'center',
              alignItems: 'center',
              backgroundColor: 'background.paper',
              borderRadius: 1,
              boxShadow: 1,
              p: 0.25, // Reduced padding
              width: 'auto',
              minWidth: 'fit-content',
            }}
          >
            {/* Download button */}
            {!disabled && (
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
                    minWidth: 32,
                    height: 32,
                    width: 32,
                    padding: '4px',
                    '&:hover': {
                      backgroundColor: 'primary.dark',
                    },
                    '& .MuiSvgIcon-root': {
                      fontSize: '1rem', // Smaller icon
                    }
                  }}
                >
                  <Download />
                </IconButton>
              </Tooltip>
            )}

            {/* Remove button */}
            {!disabled && (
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
                    minWidth: 32,
                    height: 32,
                    width: 32,
                    padding: '4px',
                    '&:hover': {
                      backgroundColor: 'error.dark',
                    },
                    '& .MuiSvgIcon-root': {
                      fontSize: '1rem', // Smaller icon
                    }
                  }}
                >
                  <Delete />
                </IconButton>
              </Tooltip>
            )}
          </Box>
        </Box>
      ) : (
        <Box 
          sx={{ 
            textAlign: 'center',
            width: '100%',
            height: '100%',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
          }}
        >
          <PhotoCamera 
            sx={{ 
              fontSize: 48, 
              color: disabled ? 'grey.400' : 'primary.main',
              mb: 1 
            }} 
          />
          <Typography 
            variant="body2" 
            color={disabled ? 'text.disabled' : 'text.primary'}
            sx={{ fontWeight: 'medium' }}
          >
            {label}
          </Typography>
          <Typography 
            variant="caption" 
            color={disabled ? 'text.disabled' : 'text.secondary'}
            sx={{ mt: 0.5 }}
          >
            Click to upload image
          </Typography>
          <Typography 
            variant="caption" 
            color={disabled ? 'text.disabled' : 'text.secondary'}
            sx={{ mt: 0.5 }}
          >
            Max size: {maxSize}KB
          </Typography>
        </Box>
      )}
    </Box>
  );
};

export default DmImageUpload;