import { Check, Close } from '@mui/icons-material';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';

import React, { useEffect, useState } from 'react';

import { DataGrid } from '@mui/x-data-grid';
import DmAutocomplete from '../DmAutocomplete';
import MobileCard from './MobileCard';
import DmTextfield from '../DmTextfield';

import showToast from '../../toastConfig';

const ModifyReason = ({
  openCancelModel,
  handleCancelClose,
  selectedRow,
  onSubmit,
  fetchHistory,
  historyRows,
  historyLoading,
  fetchReason,
  modifyOptions,
  handleModifyChange,
}) => {
  //   const [openCancelModel, setOpenCancelModal] = useState(false);
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 5,
  });

  const [formData, setFormData] = useState({
    reason: null,
    remark: '',
  });
  //console.log('MRD', formData);
  const handlePaginationChange = (newModel) => {
    setPaginationModel(newModel);
  };

  const isMobile = useMediaQuery('(max-width:600px)');
  const columns = [
    { field: 'id', headerName: 'S.No', flex: 0.2 },
    { field: 'reason', headerName: 'Reason', flex: 1 },
    { field: 'remark', headerName: 'Remark', flex: 1 },
    { field: 'mode', headerName: 'Mode', flex: 0.8 },
    { field: 'dateTime', headerName: 'Date/Time', flex: 1 },
    { field: 'userName', headerName: 'User Name', flex: 1 },
    { field: 'accountUnit', headerName: 'A/c Unit', flex: 0.8 },
  ];

  useEffect(() => {
    if (openCancelModel && selectedRow) {
      fetchHistory(selectedRow);
    }
  }, [openCancelModel, selectedRow]);

  const [formErrors, setFormErrors] = useState({});
  const handleChange = (e) => {
    const newFormData = { ...formData, [e.target.name]: e.target.value };
    setFormData(newFormData);
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    if (handleModifyChange) {
      handleModifyChange(newFormData);
    }
    // Pass the updated data
  };
  const validateForm = (data) => {
    const errors = {};

    if (!data.reason) errors.reason = 'Reason is required.';
    if (!data.remark) errors.remark = 'Remark is required.';

    return errors;
  };
  const handleSubmit = () => {
    const errors = validateForm(formData);
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      // console.log('Please fill all required fields');
      // showToast('info', 'Please fill all required fields');
      const firstErrorMessage = Object.values(errors)[0];
      showToast('error', firstErrorMessage);
      return;
    }
    console.log('formData', formData);
    onSubmit({ data: formData });

    setFormData({ reason: null, remark: '' });
    setFormErrors({});
  };
  const handleCancelCloseModified = () => {
    handleCancelClose();
    setFormData({ reason: null, remark: '' });
    setFormErrors({});
  };

  return (
    <Dialog
      open={openCancelModel}
      maxWidth="md"
      fullWidth
      sx={{ backdropFilter: 'blur(2px)' }}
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
          component="div"
          sx={{
            color: '#ffffff',
            fontSize: '16px',
            fontWeight: 500,
            letterSpacing: '0.5px',
          }}
        >
          Modify Reason
        </Typography>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton
            size="small"
            sx={{
              bgcolor: 'rgba(255,255,255,0.08)',
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.2)',
              },
            }}
            onClick={handleSubmit}
          >
            <Check sx={{ color: '#4cd137', fontSize: 18 }} />
          </IconButton>

          <IconButton
            size="small"
            sx={{
              bgcolor: 'rgba(255,255,255,0.08)',
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.2)',
              },
            }}
            onClick={handleCancelCloseModified}
          >
            <Close sx={{ color: '#ff6b6b', fontSize: 18 }} />
          </IconButton>
        </Box>
      </DialogTitle>

      <DialogContent
        sx={{
          p: 2,
          backgroundColor: '#f4f7fb',
        }}
      >
        <Paper
          elevation={3}
          sx={{
            p: 1.5,
            mt: 1,
            borderRadius: 2,
            backgroundColor: '#ffffff',
            border: '1px solid #cfd8dc',
            boxShadow: '0px 4px 12px rgba(0,0,0,0.08)',
          }}
        >
          <Grid container spacing={2.5} alignItems="center">
            <Grid item xs={12} sm={6}>
              <DmAutocomplete
                options={modifyOptions || []}
                getOptionLabel={(option) => option.name}
                onOpen={fetchReason}
                value={
                  (modifyOptions || []).find(
                    (item) =>
                      String(item?.code) === String(formData?.reason?.code)
                  ) || null
                }
                onChange={(event, newValue) => {
                  const newFormData = {
                    ...formData,
                    reason: newValue,
                  };
                  setFormData(newFormData);
                  if (handleModifyChange) {
                    handleModifyChange(newFormData);
                  }
                }}
                fullWidth
                // disabled={!isEditable}
                renderInput={(params) => (
                  <DmTextfield
                    {...params}
                    required
                    error={!!formErrors.reason}
                    // helperText={formErrors.reason}
                    label="Reason"
                    // disabled={isDisabled}
                    sx={{
                      // bgcolor: '#fff',
                      borderRadius: '10px',
                    }}
                  />
                )}
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <DmTextfield
                name="remark"
                required
                value={formData.remark}
                onChange={handleChange}
                error={!!formErrors.remark}
                // helperText={formErrors.remark}
                variantMode="outlined"
                fullWidth
                size="small"
                label="Remark"
              />
            </Grid>
          </Grid>
        </Paper>
        <Paper
          elevation={1}
          sx={{
            mt: 2,
            p: 1,
            borderRadius: 2,
            border: '1px solid #d0d7de',
            backgroundColor: '#f9fbfc',
          }}
        >
          {isMobile ? (
            <Box sx={{ mt: 2 }}>
              {historyRows.length > 0 && !historyLoading ? (
                <MobileCard data={historyRows} />
              ) : (
                <Box
                  sx={{
                    minHeight: 50,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                  }}
                >
                  <Typography color="text.secondary">
                    No details yet.
                  </Typography>
                </Box>
              )}
            </Box>
          ) : (
            <Box sx={{ width: '100%', minHeight: 200 }}>
              <DataGrid
                rows={historyRows}
                columns={columns}
                loading={historyLoading}
                getRowId={(row) => row.id}
                rowHeight={32}
                pageSizeOptions={[5, 10, 20]}
                paginationModel={paginationModel}
                onPaginationModelChange={handlePaginationChange}
                pagination
                hideFooterSelectedRowCount
                sx={{
                  /* ===== HEADER ===== */
                  '& .MuiDataGrid-columnHeaders': {
                    backgroundColor: '#0B3C5D',
                    color: '#ffffff',
                    minHeight: 25,
                    maxHeight: 25,
                  },
                  '& .MuiDataGrid-columnHeader': {
                    backgroundColor: '#0B3C5D',
                    minHeight: 25,
                    maxHeight: 25,
                    paddingY: 0.5,
                  },
                  '& .MuiDataGrid-columnHeaderTitle': {
                    color: '#ffffff',
                    fontWeight: 600,
                    fontSize: '10px',
                  },

                  /* ===== ROW DATA ===== */
                  '& .MuiDataGrid-row': {
                    maxHeight: 20,
                    minHeight: 20,
                  },
                  '& .MuiDataGrid-cell': {
                    fontSize: '9.1px',
                    paddingY: '1px',
                  },

                  /* ===== FOOTER ===== */
                  '& .MuiDataGrid-footerContainer': {
                    backgroundColor: '#0B3C5D',
                    color: '#ffffff',
                    minHeight: 28,
                    maxHeight: 28,
                  },
                  '& .MuiTablePagination-root': {
                    color: '#ffffff',
                    fontSize: '8.5px',
                  },

                  /* ===== STRIPES ===== */
                  '& .even-row': { backgroundColor: '#f5f5f5' },
                  '& .odd-row': { backgroundColor: '#eaeaea' },

                  '& .MuiDataGrid-root': { border: 'none' },
                }}
                disableColumnFilter
                disableColumnMenu
                disableColumnSelector
                disableColumnResize
                disableColumnSorting
              />
            </Box>
          )}
        </Paper>
      </DialogContent>
    </Dialog>
  );
};

export default ModifyReason;
