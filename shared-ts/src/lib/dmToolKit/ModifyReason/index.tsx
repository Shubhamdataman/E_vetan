import { Check, Close } from '@mui/icons-material';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  Paper,
  Typography,
  useMediaQuery,
} from '@mui/material';
import React, { useEffect, useState } from 'react';
import { DataGrid, GridColDef, GridPaginationModel } from '@mui/x-data-grid';
import DmAutocomplete from '../DmAutocomplete';
import DmTextfield from '../DmTextfield';
import showToast from '../../utils/toastConfig';
import MobileCard from './MobileCard';

/* ----------------------------- Types ----------------------------- */

interface ReasonOption {
  code: string | number;
  name: string;
}

interface HistoryRow {
  id: string;
  reason: string;
  remark: string;
  mode: string;
  dateTime: string;
  userName: string;
  accountUnit: string;
}

interface FormData {
  reason: ReasonOption | null;
  remark: string;
}

interface FormErrors {
  reason?: string;
  remark?: string;
}

interface ModifyReasonProps {
  openCancelModel: boolean;
  handleCancelClose: () => void;
  selectedRow: string | number | null;
  onSubmit: (payload: { data: FormData }) => void;
  fetchHistory: (row: string | number) => void;
  historyRows: HistoryRow[];
  historyLoading: boolean;
  fetchReason: () => void;
  modifyOptions: ReasonOption[];
  handleModifyChange: (data: FormData) => void;
}

/* ---------------------------------------------------------------- */

function ModifyReason({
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
}: ModifyReasonProps) {
  const [paginationModel, setPaginationModel] = useState<GridPaginationModel>({
    page: 0,
    pageSize: 5,
  });

  const [formData, setFormData] = useState<FormData>({
    reason: null,
    remark: '',
  });

  const [formErrors, setFormErrors] = useState<FormErrors>({});

  const isMobile = useMediaQuery('(max-width:600px)');

  /* --------------------------- Columns --------------------------- */

  const columns: GridColDef<HistoryRow>[] = [
    { field: 'id', headerName: 'S.No', flex: 0.2 },
    { field: 'reason', headerName: 'Reason', flex: 1 },
    { field: 'remark', headerName: 'Remark', flex: 1 },
    { field: 'mode', headerName: 'Mode', flex: 0.8 },
    { field: 'dateTime', headerName: 'Date/Time', flex: 1 },
    { field: 'userName', headerName: 'User Name', flex: 1 },
    { field: 'accountUnit', headerName: 'A/c Unit', flex: 0.8 },
  ];

  /* --------------------------- Effects --------------------------- */

  useEffect(() => {
    if (openCancelModel && selectedRow !== null) {
      fetchHistory(selectedRow);
    }
  }, [openCancelModel, selectedRow]);

  /* --------------------------- Handlers -------------------------- */

  const handlePaginationChange = (newModel: GridPaginationModel): void => {
    setPaginationModel(newModel);
  };

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ): void => {
    const newFormData: FormData = {
      ...formData,
      [e.target.name]: e.target.value,
    } as FormData;

    setFormData(newFormData);
    setFormErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    handleModifyChange(newFormData);
  };

  const validateForm = (data: FormData): FormErrors => {
    const errors: FormErrors = {};

    if (!data.reason) errors.reason = 'Reason is required.';
    if (!data.remark) errors.remark = 'Remark is required.';

    return errors;
  };

  const handleSubmit = (): void => {
    const errors = validateForm(formData);
    setFormErrors(errors);

    if (Object.keys(errors).length > 0) {
      showToast('error', Object.values(errors)[0]);
      return;
    }

    onSubmit({ data: formData });
    setFormData({ reason: null, remark: '' });
    setFormErrors({});
  };

  const handleCancelCloseModified = (): void => {
    handleCancelClose();
    setFormData({ reason: null, remark: '' });
    setFormErrors({});
  };

  /* ----------------------------- JSX ----------------------------- */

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
            onClick={handleSubmit}
            sx={{
              bgcolor: 'rgba(255,255,255,0.08)',
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.2)',
              },
            }}
          >
            <Check sx={{ color: '#4cd137', fontSize: 18 }} />
          </IconButton>
          <IconButton
            size="small"
            onClick={handleCancelCloseModified}
            sx={{
              bgcolor: 'rgba(255,255,255,0.08)',
              '&:hover': {
                bgcolor: 'rgba(255,255,255,0.2)',
              },
            }}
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
                options={modifyOptions}
                getOptionLabel={(option: ReasonOption) => option.name}
                onOpen={fetchReason}
                value={
                  modifyOptions.find(
                    (item) =>
                      String(item.code) === String(formData.reason?.code)
                  ) || null
                }
                onChange={(_, newValue: ReasonOption | null) => {
                  const updated = { ...formData, reason: newValue };
                  setFormData(updated);
                  handleModifyChange(updated);
                }}
                textFieldProps={{
                  required: true,
                  error: !!formErrors.reason,
                  label: 'Reason',
                }}
                size="small"
              />
            </Grid>

            <Grid item xs={12} sm={6}>
              <DmTextfield
                name="remark"
                value={formData.remark}
                onChange={handleChange}
                error={!!formErrors.remark}
                required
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
              <MobileCard data={historyRows} />
            </Box>
          ) : (
            <Box sx={{ width: '100%', minHeight: 200 }}>
              <DataGrid
                rows={historyRows}
                columns={columns}
                loading={historyLoading}
                getRowId={(row) => row.id}
                paginationModel={paginationModel}
                onPaginationModelChange={handlePaginationChange}
                pageSizeOptions={[5, 10, 20]}
                pagination
                rowHeight={32}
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
}

export default ModifyReason;
