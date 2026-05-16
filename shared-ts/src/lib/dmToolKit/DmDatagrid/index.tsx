import { useState } from 'react';
import {
  Box,
  IconButton,
  Card,
  Typography,
  useMediaQuery,
} from '@mui/material';
import {
  DataGrid,
  GridColDef,
  GridRowId,
} from '@mui/x-data-grid';

interface ActionType<T> {
  icon: React.ReactNode;
  onClick: (row: T) => void;
  disabled?: (row: T) => boolean;
}

interface DMDataGridProps<T extends { id: string | number }> {
  columns: GridColDef<T>[];
  rows: T[];
  actions?: ActionType<T>[];
  onRowClick?: (row: T) => void;
  onRowSelectionModelChange?: (selection: T['id'][]) => void;
}

function DMDataGrid<T extends { id: string | number }>({
  columns,
  rows,
  actions,
  onRowClick,
  onRowSelectionModelChange,
}: DMDataGridProps<T>) {
  const [paginationModel, setPaginationModel] = useState({
    page: 0,
    pageSize: 5,
  });

  const isMobile = useMediaQuery('(max-width:768px)');

  const handlePaginationChange = (newModel: typeof paginationModel) => {
    setPaginationModel(newModel);
  };

  const handleRowSelection = (selectionModel: readonly GridRowId[]) => {
    onRowSelectionModelChange?.(Array.from(selectionModel)); // convert readonly to mutable array
  };

  // Add actions column if actions exist
  const enhancedColumns: GridColDef[] = actions
    ? [
        ...columns,
        {
          field: 'actions',
          headerName: 'Actions',
          flex: 1,
          sortable: false,
          filterable: false,
          renderCell: (params) => (
            <Box sx={{ display: 'flex', gap: 1 }}>
              {actions.map((action, index) => (
                <IconButton
                  key={index}
                  onClick={() => action.onClick(params.row as T)}
                  disabled={action.disabled?.(params.row as T)}
                  size="small"
                >
                  {action.icon}
                </IconButton>
              ))}
            </Box>
          ),
        },
      ]
    : columns;

  // Mobile card rendering
  if (isMobile) {
    return (
      <Box className="dmMobileDataGridBox">
        {rows.map((row) => (
          <Card
            key={row.id}
            className="dmMobileDataGridCardContainer"
            sx={{
              boxShadow: 3,
              cursor: onRowClick ? 'pointer' : 'default',
              mb: 1,
            }}
            onClick={() => onRowClick?.(row)}
          >
            {columns
              .filter((col) => col.field !== 'actions')
              .map((col) => (
                <Box key={col.field} className="dmMobileDataGridCardBox">
                  <Typography sx={{ fontSize: 8, color: '#779CAB' }}>
                    {col.headerName}
                  </Typography>
                  <Typography sx={{ fontSize: 10 }}>
                    {String(row[col.field as keyof T] ?? '')}
                  </Typography>
                </Box>
              ))}

            {actions && (
              <Box sx={{ display: 'flex', gap: 1, p: 1 }}>
                {actions.map((action, index) => (
                  <IconButton
                    key={index}
                    onClick={() => action.onClick(row)}
                    disabled={action.disabled?.(row)}
                    size="small"
                  >
                    {action.icon}
                  </IconButton>
                ))}
              </Box>
            )}
          </Card>
        ))}
      </Box>
    );
  }

  // Desktop DataGrid rendering
  return (
    <Box className="dmDataGridContainer">
      <DataGrid
        rows={rows}
        columns={enhancedColumns}
        getRowId={(row) => row.id}
        onRowClick={(params) => onRowClick?.(params.row as T)}
        onRowSelectionModelChange={handleRowSelection}
        rowHeight={40}
        columnHeaderHeight={35}
        hideFooter
        getRowClassName={(params) =>
          params.indexRelativeToCurrentPage % 2 === 0 ? 'even-row' : 'odd-row'
        }
        sx={{
          borderTop: 'none',
          borderRight: 'none',
          borderLeft: 'none',
          borderRadius: 0,
          '& .MuiDataGrid-columnHeaders': { borderBottom: '1px solid #ccc' },
          '& .MuiDataGrid-columnHeaderTitle': {
            fontWeight: 'bold',
            fontSize: 10,
            color: '#779CAB',
          },
          '& .MuiDataGrid-cell': {
            fontSize: 10,
            display: 'flex',
            alignItems: 'center',
            borderColor: 'transparent !important',
          },
          '& .MuiDataGrid-row:hover': { backgroundColor: '#F2F6F7' },
          '& .even-row': { backgroundColor: '#fff' },
          '& .odd-row': { backgroundColor: '#fbfbfb' },
          '& .MuiDataGrid-footerContainer': {
            minHeight: 32,
            maxHeight: 32,
            fontSize: 8,
            display: 'flex',
            alignItems: 'center',
          },
          '& .MuiTablePagination-root': { fontSize: 10 },
          '& .MuiTablePagination-displayedRows, & .MuiTablePagination-selectLabel':
            { fontSize: 10 },
          '& .MuiTablePagination-select': {
            fontSize: 10,
            padding: '0px 8px !important',
            minHeight: '10px',
          },
          '& .MuiSvgIcon-root': { fontSize: 14 },
          '& .MuiDataGrid-columnSeparator': { display: 'none !important' },
        }}
        disableColumnFilter
        disableColumnMenu
        disableColumnSelector
        disableColumnResize
        disableColumnSorting
      />
    </Box>
  );
}

export default DMDataGrid;
