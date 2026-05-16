import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  TextField,
  Stack,
} from '@mui/material';
import { validateNumber } from '@dataman-erp/shared-ts';
import { ProfessionalTaxRow, RowErrors, RowInputState } from '@dataman-erp/redux_states_ts';

interface RowDialogProps {
  // Dialog State
  isOpen: boolean;
  mode: 'add' | 'edit';

  // Data
  rowInput: RowInputState;
  rowErrors: RowErrors;
  existingRows: ProfessionalTaxRow[];
  editingRowSno: number | null;

  // Callbacks
  onRowInputChange: (field: keyof RowInputState, value: string) => void;
  onSave: () => void;
  onCancel: () => void;
}

// ==================== COMPONENT ====================

const RowDialog = ({
  isOpen,
  mode,
  rowInput,
  rowErrors,
  existingRows,
  editingRowSno,
  onRowInputChange,
  onSave,
  onCancel,
}: RowDialogProps) => {
  const isEditMode = mode === 'edit';
  const dialogTitle = isEditMode ? 'Edit Tax Bracket Row' : 'Add Tax Bracket Row';
  const submitButtonText = isEditMode ? 'Update Row' : 'Add Row';
  const headerGradient = isEditMode
    ? 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)'
    : 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)';
  const buttonGradient = isEditMode
    ? 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)'
    : 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)';

  return (
    <Dialog
      open={isOpen}
      onClose={onCancel}
      maxWidth="sm"
      fullWidth
      PaperProps={{
        sx: {
          borderRadius: '12px',
          boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        },
      }}
    >
      <DialogTitle
        sx={{
          background: headerGradient,
          color: 'white',
          fontWeight: 700,
          fontSize: '16px',
        }}
      >
        {dialogTitle}
      </DialogTitle>

      <DialogContent sx={{ pt: 3 }}>
        <Stack spacing={2.5} sx={{ mt: 2 }}>
          {/* From Salary */}
          <TextField
            label="From Salary"
            fullWidth
            size="small"
            value={rowInput.fromSalary}
            onChange={(e) => {
              if (validateNumber(e.target.value, 9, 2)) {
                onRowInputChange('fromSalary', e.target.value);
              }
            }}
            error={!!rowErrors.fromSalary}
            helperText={rowErrors.fromSalary}
            placeholder="Enter minimum salary (cannot be zero)"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
              },
            }}
          />

          {/* To Salary */}
          <TextField
            label="To Salary"
            fullWidth
            size="small"
            value={rowInput.toSalary}
            onChange={(e) => {
              if (validateNumber(e.target.value, 9, 2)) {
                onRowInputChange('toSalary', e.target.value);
              }
            }}
            error={!!rowErrors.toSalary}
            helperText={rowErrors.toSalary}
            placeholder="Enter maximum salary (cannot be zero)"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
              },
            }}
          />

          {/* Tax Amount */}
          <TextField
            label="Tax Amount"
            fullWidth
            size="small"
            value={rowInput.tax}
            onChange={(e) => {
              if (validateNumber(e.target.value, 9, 2)) {
                onRowInputChange('tax', e.target.value);
              }
            }}
            error={!!rowErrors.tax}
            helperText={rowErrors.tax}
            placeholder="Enter tax amount"
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: '8px',
              },
            }}
          />
        </Stack>
      </DialogContent>

      <DialogActions sx={{ p: 2, gap: 1 }}>
        <Button
          onClick={onCancel}
          variant="outlined"
          sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
        >
          Cancel
        </Button>
        <Button
          onClick={onSave}
          variant="contained"
          sx={{
            borderRadius: '8px',
            textTransform: 'none',
            fontWeight: 600,
            background: buttonGradient,
          }}
        >
          {submitButtonText}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default RowDialog;
