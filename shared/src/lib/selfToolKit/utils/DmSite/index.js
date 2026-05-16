import { DataGrid } from '@mui/x-data-grid';
import { useEffect, useState } from 'react';
import DmBox from '../../../dmToolKit/DmBox';
import DmTextfield from '../../../dmToolKit/DmTextfield';
import DmButton from '../../../dmToolKit/DmButton';
import DmChip from '../../../dmToolKit/DmChip';
import {
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  Grid,
  IconButton,
  InputAdornment,
  Modal,
  Paper,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { Check, Close } from '@mui/icons-material';

function DmSite({
  isSearchModalOpen,
  setIsSearchModalOpen,
  searchColumns,
  selectLinkedUserClick,
  isMobile,
  modalTitle,
  specificColumn,
  sortfield,
  isSelect = 'false',
  fetchRows,
  getRowId,
  config,
  queryParams,
  selectedSite,
}) {
  console.log('SS', selectedSite);
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [rowCount, setRowCount] = useState(0);

  const [searchText, setSearchText] = useState('');
  const [selectedHeader, setSelectedHeader] = useState(sortfield);
  const [selectionModel, setSelectionModel] = useState([]);
  const [selectedRowsMap, setSelectedRowsMap] = useState({});

  const columns = [
    ...(isSelect
      ? [
          {
            field: 'select',
            headerName: '',
            width: 50,
            sortable: false,
            filterable: false,
            disableColumnMenu: true,
            renderCell: (params) => (
              <input
                type="checkbox"
                checked={selectionModel.includes(params.row.code)}
                onChange={(e) => {
                  const code = params.row.code;
                  if (e.target.checked) {
                    setSelectionModel((prev) => [...prev, code]);
                    setSelectedRowsMap((prev) => ({
                      ...prev,
                      [code]: params.row,
                    }));
                  } else {
                    setSelectionModel((prev) =>
                      prev.filter((id) => id !== code)
                    );
                    setSelectedRowsMap((prev) => {
                      const updated = { ...prev };
                      delete updated[code];
                      return updated;
                    });
                  }
                }}
              />
            ),
          },
        ]
      : []),
    ...searchColumns.map((col) => ({
      ...col,
      headerClassName: col.field === selectedHeader ? 'selected-header' : '',
    })),
  ];

  useEffect(() => {
    if (isSearchModalOpen && selectedSite && selectedSite.length > 0) {
      const codes = selectedSite?.map((item) => item.code);

      setSelectionModel(codes);

      const map = {};
      selectedSite?.forEach((item) => {
        map[item.code] = item;
      });
      setSelectedRowsMap(map);
    }
  }, [isSearchModalOpen, selectedSite]);

  useEffect(() => {
    if (isSearchModalOpen) {
      loadData();
    }
  }, [searchText, page, pageSize, isSearchModalOpen]);

  useEffect(() => {
    if (isSearchModalOpen) {
      setPage(0);
    }
  }, [isSearchModalOpen]);

  const loadData = async () => {
    // if (!fetchRows) return;
    // // console.log('sortfield', sortfield);

    try {
      const payload = {
        sort: [{ field: sortfield, order: 'desc' }],
        filters: [
          {
            field: selectedHeader,
            value: searchText,
            operator: 'beginswith',
            datatype: selectedHeader === specificColumn ? 'date' : 'string',
          },
        ],
        page: page,
        size: pageSize,
      };

      console.log('qqqq', queryParams);

      let response;
      if (queryParams) {
        // Pass queryParams as the third parameter
        response = await fetchRows(payload, config, queryParams);
      } else {
        response = await fetchRows(payload, config);
      }
      console.log('res', response);
      setRows(response?.data?.data || []);
      setRowCount(response?.data?.totalCount || 0);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleColumnHeaderClick = (params) => {
    //  // console.log('Clicked column:', params.colDef);
    setSelectedHeader(params.colDef.field);
  };

  const handleSelectClick = () => {
    if (selectionModel.length > 0) {
      const selectedRows = selectionModel.map((id) => selectedRowsMap[id]);
      //   // console.log('Selected rows:', selectedRows);
      selectLinkedUserClick(selectedRows);
      setIsSearchModalOpen(false);
      setSelectionModel([]);
      setSelectedRowsMap({});
    }
  };

  // Get selected order numbers
  const selectedOrderNos = Object.values(selectedRowsMap).map(
    (row) => row.name
  );

  return (
    <Dialog
      open={isSearchModalOpen}
      maxWidth="sm"
      fullWidth
      onClose={() => {
        setIsSearchModalOpen(false);
        setSelectionModel([]);
        setSelectedRowsMap({});
      }}
      sx={{
        '& .MuiDialog-paper': {
          borderRadius: '10px',
          backdropFilter: 'blur(2px)',
        },
      }}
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
          sx={{
            color: '#fff',
            fontSize: 14,
            fontWeight: 500,
          }}
        >
          Manage Site
        </Typography>

        <Box sx={{ display: 'flex', gap: 1 }}>
          <IconButton size="small" onClick={handleSelectClick}>
            <Check sx={{ color: '#4cd137', fontSize: 18 }} />
          </IconButton>
          <IconButton size="small" onClick={() => setIsSearchModalOpen(false)}>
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
            <Grid item xs={12} sm={12}>
              <DmTextfield
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder={`Search ${modalTitle}...`}
                InputProps={{
                  startAdornment: (
                    <InputAdornment position="start">
                      <SearchIcon fontSize="small" />
                    </InputAdornment>
                  ),
                }}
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
          <Box sx={{ width: '100%', minHeight: 200 }}>
            <DataGrid
              rows={rows}
              columns={columns}
              getRowId={getRowId}
              pagination
              paginationModel={{ page, pageSize }}
              onPaginationModelChange={(model) => {
                // console.log("model", model)
                if (model.pageSize !== pageSize) {
                  setPage(0);
                  setPageSize(model.pageSize);
                } else {
                  setPage(model.page);
                }
              }}
              paginationMode="server"
              rowCount={rowCount}
              pageSizeOptions={[5, 10, 15]}
              getRowClassName={(params) => {
                return params.indexRelativeToCurrentPage % 2 === 0
                  ? 'even-row'
                  : 'odd-row';
              }}
              onColumnHeaderClick={handleColumnHeaderClick}
              onRowClick={(params) => {
                if (!isSelect) {
                  // console.log('Selected Row:', params.row);
                  selectLinkedUserClick(params.row);
                  setIsSearchModalOpen(false);
                }
              }}
              rowHeight={40}
              columnHeaderHeight={35}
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
                  backgroundColor: '#436775',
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
            />
          </Box>
        </Paper>

        {isSelect ? (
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
            {isSelect && (
              <DmBox
                sx={{
                  display: 'flex',
                  flexWrap: 'wrap',
                }}
              >
                {/* <DmButton
              variant="contained"
              onClick={handleSelectClick}
              disabled={selectionModel.length === 0}
              sx={{ width: '40%' }}
            >
              Select ({selectionModel.length})
            </DmButton> */}

                {selectedOrderNos.map((orderNo, index) => (
                  <DmChip
                    label={orderNo}
                    size="small"
                    sx={{
                      fontSize: 15,
                      height: 25,
                      px: 0.6,
                      backgroundColor: '#eef2ff',
                      color: '#3f51b5',
                    }}
                  />
                ))}
              </DmBox>
            )}
          </Paper>
        ) : null}
      </DialogContent>
    </Dialog>
  );
}

export default DmSite;
