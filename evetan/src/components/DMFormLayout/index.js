import React from 'react';
import {
  Box,
  Card,
  CardContent,
  CardHeader,
  Divider,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import {
  Edit as EditIcon,
  Search as SearchIcon,
  Delete as DeleteIcon,
  Close as CloseIcon,
  Save as SaveIcon,
  Add as AddIcon,
} from '@mui/icons-material';

function DMFormLayout({
  formName,
  children,
  formData,
  isAdd,
  isEdit,
  handleAdd,
  handleEdit,
  handleSave,
  handleClose,
  handleDelete,
  handleSearch,
}) {
  return (
    <Box
      sx={{
        display: 'flex',
        justifyContent: 'center',
        bgcolor: '#f4f6f8',
      }}
    >
      <Card
        sx={{ width: '100%', maxWidth: 1200, boxShadow: 3, borderRadius: 2 }}
      >
        <CardHeader
          title={formName}
          sx={{ bgcolor: 'ActiveBorder', color: 'white' }}
          action={
            <Stack direction="row" spacing={2}>
              <IconButton
                color="secondary"
                onClick={handleSearch}
                disabled={isEdit || isAdd}
              >
                <SearchIcon fontSize="small" />
              </IconButton>
              <IconButton
                color="success"
                onClick={handleAdd}
                disabled={isEdit || isAdd}
              >
                <AddIcon fontSize="small" />
              </IconButton>
              <IconButton
                color="primary"
                onClick={handleEdit}
                disabled={isEdit || isAdd}
              >
                <EditIcon fontSize="small" />
              </IconButton>
              <IconButton
                color="error"
                onClick={handleDelete}
                disabled={isEdit || isAdd}
              >
                <DeleteIcon fontSize="small" />
              </IconButton>
              <IconButton
                color="warning"
                onClick={handleClose}
                disabled={!isEdit && !isAdd}
              >
                <CloseIcon fontSize="small" />
              </IconButton>
              <IconButton
                color="primary"
                onClick={handleSave}
                disabled={!isEdit && !isAdd}
              >
                <SaveIcon fontSize="small" />
              </IconButton>
            </Stack>
          }
        />
        <CardContent>{children}</CardContent>
        <Divider />
        <CardContent sx={{ bgcolor: '#d3d3d3' }}>
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
            }}
          >
            <Typography variant="body2" textAlign={'left'}>
              Prepared By:
              {/* {formData.preparedBy} */}
            </Typography>
            <Typography variant="body2" textAlign={'right'}>
              Last Modified By:
              {/* {formData.modifiedBy} */}
            </Typography>
          </Box>
        </CardContent>
      </Card>
    </Box>
  );
}

export default DMFormLayout;
