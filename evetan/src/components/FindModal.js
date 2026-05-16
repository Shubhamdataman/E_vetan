import React from 'react';
import {
  Box,
  Button,
  Modal,
  Paper,
  Stack,
  Typography,
  Alert,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';

const FindModal = ({
  header,
  isModalOpen,
  setIsModalOpen,
  gridColumns,
  gridRows,
  handleCardSelection,
  handleSelect,
  error,
  loading,
}) => {
  return (
    <Modal open={isModalOpen} onClose={() => setIsModalOpen(false)}>
      <Box
        sx={{
          p: 4,
          bgcolor: 'background.paper',
          borderRadius: 2,
          margin: 'auto',
          mt: 5,
          width: '80%',
        }}
      >
        <Typography variant="h6" gutterBottom>
          {header}
        </Typography>
        {error && <Alert severity="warning">{error}</Alert>}
        {loading ? (
          <Typography>Loading data...</Typography>
        ) : (
          <Paper sx={{ height: 300 }}>
            <DataGrid
              rows={gridRows}
              columns={gridColumns}
              getRowId={(row) => row.ruleCode}
              pageSize={5}
              rowsPerPageOptions={[5]}
              onRowClick={(params) => handleCardSelection(params.row.ruleCode)}
              sx={{
                my: 1,
                height: '100%',
                '& .MuiDataGrid-cell': {
                  fontSize: 'smaller',
                  outline: 'none',
                },
                '& .MuiDataGrid-columnHeaderTitle': {
                  fontWeight: 600,
                  fontSize: 'smaller',
                  textWrap: 'balance',
                },
              }}
            />
          </Paper>
        )}
        <Stack direction="row" spacing={2} sx={{ mt: 2 }}>
          <Button variant="contained" color="primary" onClick={handleSelect}>
            Select
          </Button>
          <Button
            variant="outlined"
            color="secondary"
            onClick={() => setIsModalOpen(false)}
          >
            Close
          </Button>
        </Stack>
      </Box>
    </Modal>
  );
};

export default FindModal;