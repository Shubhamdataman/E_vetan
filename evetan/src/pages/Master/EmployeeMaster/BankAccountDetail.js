import { useEffect, useState } from 'react';
import {
  Box,
  Button,
  Paper,
  Typography,
  IconButton,
  Tooltip,
  useTheme,
  useMediaQuery,
} from '@mui/material';
import { DataGrid } from '@mui/x-data-grid';
import { useNavigate } from 'react-router-dom';
import { useSelector } from 'react-redux';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Clear as ClearIcon,
} from '@mui/icons-material';

const BankAccountDetail = ({ isDisabled }) => {
  const employeeData = useSelector((state) => state.employeeMaster);
  const navigate = useNavigate();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [pageSize, setPageSize] = useState(5);
  const [page, setPage] = useState(0);
  const ex = [
    {
      searchKey: 1,
      acType: 'Savings',
      accountNo: '2345646464564',
      bankName: 'SBI BANK',
      bankBranch: 'Mall Road',
      ifscCode: 'SBI4545',
      swiftCode: 'Swift343',
      defaultTag: '1',
    },
  ];
  const [rows, setRows] = useState(
    employeeData?.masterData?.bankAccountDetails || []
  );
  const [searchText, setSearchText] = useState('');
  const [searchField, setSearchField] = useState('accountNo'); // default search field
  const [filteredRows, setFilteredRows] = useState(rows);

  useEffect(() => {
    setFilteredRows(rows);
  }, [rows]);

  const handleSearch = (value) => {
    setSearchText(value);
    if (!value.trim()) {
      setFilteredRows(rows);
      return;
    }

    const filtered = rows.filter((row) => {
      const fieldValue = String(row[searchField] || '').toLowerCase();
      return fieldValue.includes(value.toLowerCase());
    });
    setFilteredRows(filtered);
  };

  const columns = [
    {
      field: 'acType',
      headerName: 'Account Type',
      flex: 1,
    },
    {
      field: 'accountNo',
      headerName: 'Account No.',
      flex: 1,
    },
    {
      field: 'bankName',
      headerName: 'Bank',
      flex: 1,
    },
    {
      field: 'bankBranch',
      headerName: 'Branch',
      flex: 1,
    },
    {
      field: 'ifscCode',
      headerName: 'IFSC Code',
      flex: 1,
    },
    {
      field: 'swiftCode',
      headerName: 'Swift Code',
      flex: 1,
    },
    {
      field: 'defaultTag',
      headerName: 'Default',
      flex: 1,
      renderCell: (params) => (
        <Typography variant="body2">
          {params.row.isDefault ? 'Yes' : 'No'}
        </Typography>
      ),
    },
    {
      field: 'actions',
      headerName: 'Actions',
      flex: 1,
      renderCell: (params) => (
        <Tooltip title="Edit Account">
          <IconButton
            size="small"
            onClick={(e) => {
              e.stopPropagation();
              handleEdit(params.row);
            }}
            sx={{
              color: theme.palette.primary.main,
              '&:hover': {
                backgroundColor: theme.palette.primary.light,
                color: theme.palette.primary.dark,
              },
            }}
          >
            <EditIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      ),
    },
  ];

  const newColums = [
    ...columns.map((col) => ({
      ...col,
      headerClassName: col.field === searchField ? 'selected-header' : '',
    })),
  ];

  const handleAddBankAccount = () => {
    navigate('/bankAccountDetail', {
      state: {
        action: 'add',
        id: employeeData?.subCode,
        name: employeeData?.name,
      },
    });
  };

  const handleEdit = (row) => {
    navigate(`/bankAccountDetail`, {
      state: {
        action: 'edit',
        row: row
      },
    });
  };

  // Calculate total pages
  const totalPages = Math.ceil(rows.length / pageSize);

  return (
    <Paper
      elevation={0}
      sx={{
        p: 3,
        height: '100%',
        borderRadius: 3,
        background: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
        border: `1px solid ${theme.palette.divider}`,
      }}
    >
      {/* Header Section */}
      <Box
        sx={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          mb: 2,
          pb: 1,
          borderBottom: `1px solid ${theme.palette.divider}`,
        }}
      >
        {/* Search Section */}
        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
          {/* Search input */}
          <Paper
            elevation={0}
            sx={{
              p: 0.5,
              display: 'flex',
              alignItems: 'center',
              gap: 1,
              border: `1px solid ${theme.palette.divider}`,
              borderRadius: '8px',
              minWidth: '220px',
            }}
          >
            <input
              disabled={isDisabled}
              type="text"
              value={searchText}
              onChange={(e) => handleSearch(e.target.value)}
              placeholder={`Search ${
                columns.find((col) => col.field === searchField)?.headerName ||
                'Account No.'
              }`}
              style={{
                border: 'none',
                outline: 'none',
                padding: '4px 8px',
                fontSize: '14px',
                flex: 1,
                minWidth: '150px',
              }}
            />
            {searchText && !isDisabled && (
              <IconButton
                size="small"
                onClick={() => handleSearch('')}
                sx={{ p: 0.5 }}
              >
                <ClearIcon fontSize="small" />
              </IconButton>
            )}
          </Paper>
        </Box>

        {/* Compact Add Button */}
        <Button
          variant="contained"
          color="primary"
          startIcon={<AddIcon />}
          onClick={handleAddBankAccount}
          disabled={isDisabled}
          sx={{
            textTransform: 'none',
            borderRadius: '8px',
            px: 2,
            py: 0.8,
            fontSize: '0.875rem',
            fontWeight: 500,
            minWidth: 'auto',
            '& .MuiButton-startIcon': {
              marginRight: '4px',
            },
          }}
        >
          Add Bank
        </Button>
      </Box>

      {/* DataGrid Section */}
      <Paper elevation={0}>
        <DataGrid
          rows={filteredRows}
          columns={newColums}
          rowHeight={40}
          columnHeaderHeight={35}
          pageSize={pageSize}
          rowsPerPageOptions={[5, 10, 20]}
          onColumnHeaderClick={(params) =>
            !isDisabled && setSearchField(params.field)
          }
          onPageSizeChange={(newPageSize) => setPageSize(newPageSize)}
          paginationMode="client"
          page={page}
          onPageChange={(newPage) => setPage(newPage)}
          rowCount={rows.length}
          pagination
          disableSelectionOnClick
          getRowId={(row) => row.searchKey}
          getRowClassName={(params) =>
            params.indexRelativeToCurrentPage % 2 === 0 ? 'even-row' : 'odd-row'
          }
          onRowClick={(params) => !isDisabled && handleEdit(params.row)}
          sx={{
            borderTop: 'none',
            borderRight: 'none',
            borderLeft: 'none',
            borderRadius: 0,
            '& .MuiDataGrid-columnHeader': {
              borderBottom: '1px solid #ccc',
              bgcolor: 'primary.main',
              color: '#fff',
            },
            '& .MuiDataGrid-columnHeaderTitle': {
              fontWeight: 'bold',
              fontSize: 10,
            },
            '& .selected-header': {
              backgroundColor: '#b3cccc',
              color: 'black',
            },
            '& .MuiDataGrid-cell': {
              fontSize: 10,
              display: 'flex',
              alignItems: 'center',
              borderColor: 'transparent !important',
              cursor: 'pointer',
            },
            '& .MuiDataGrid-row:hover': {
              backgroundColor: '#F2F6F7',
            },
            '& .even-row': {
              backgroundColor: '#fff',
            },
            '& .odd-row': {
              backgroundColor: '#fbfbfb',
            },
            '& .MuiDataGrid-footerContainer': {
              minHeight: 40,
              maxHeight: 40,
              fontSize: 8,
              display: 'flex',
              alignItems: 'center',
            },
            '& .MuiTablePagination-root': {
              fontSize: 10,
              maxHeight: 'none',
            },
            '& .MuiTablePagination-displayedRows, & .MuiTablePagination-selectLabel':
              {
                fontSize: 10,
              },
            '& .MuiTablePagination-select': {
              fontSize: 10,
              padding: '2px 8px !important',
              minHeight: '20px',
            },
            '& .MuiSvgIcon-root': {
              fontSize: 14,
            },
            '& .MuiDataGrid-columnSeparator': {
              display: 'none !important',
            },
            '& .MuiDataGrid-columnHeaders': {
              borderRight: 'none !important',
            },
          }}
          disableColumnFilter
          disableColumnMenu
          disableColumnSelector
          disableColumnResize
          disableColumnSorting
          disableRowSelectionOnClick
          componentsProps={{
            pagination: {
              labelRowsPerPage: 'Rows per page:',
              labelDisplayedRows: ({ from, to, count }) =>
                `${from}-${to} of ${count} accounts`,
            },
          }}
        />
      </Paper>
    </Paper>
  );
};

export default BankAccountDetail;
