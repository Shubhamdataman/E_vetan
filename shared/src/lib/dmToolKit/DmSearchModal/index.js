import { DataGrid } from '@mui/x-data-grid';
import { useEffect, useRef, useState } from 'react';
import DmBox from '../DmBox';
import DmTextfield from '../DmTextfield';
import DmButton from '../DmButton';
import DmChip from '../DmChip';
import {
  Button,
  Chip,
  IconButton,
  InputAdornment,
  Modal,
  Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import { Close } from '@mui/icons-material';

function DmSearchModal({
  isSearchModalOpen,
  setIsSearchModalOpen,
  searchColumns,
  selectLinkedUserClick,
  isMobile,
  modalTitle,
  specificColumn,
  sortfield,
  headerName = 'Name',
  isSelect = 'false',
  fetchRows,
  getRowId,
  config,
  queryParams,
}) {
  const [rows, setRows] = useState([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [rowCount, setRowCount] = useState(0);

  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');

  const [selectedHeader, setSelectedHeader] = useState(sortfield);
  const [selectedHeaderName, setSelectedHeaderName] = useState(headerName);
  const [selectionModel, setSelectionModel] = useState([]);
  const [selectedRowsMap, setSelectedRowsMap] = useState({});
  const searchInputRef = useRef(null);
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
                // checked={selectionModel.includes(params.row.code)}
                checked={selectionModel.includes(params.id)}
                onChange={(e) => {
                  const id = params.id;

                  if (e.target.checked) {
                    setSelectionModel((prev) => [...prev, id]);
                    setSelectedRowsMap((prev) => ({
                      ...prev,
                      [id]: params.row,
                    }));
                  } else {
                    setSelectionModel((prev) =>
                      prev.filter((rowId) => rowId !== id)
                    );

                    setSelectedRowsMap((prev) => {
                      const updated = { ...prev };
                      delete updated[id];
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
    if (isSearchModalOpen) {
      loadData();
    }
  }, [debouncedSearchText, page, pageSize, isSearchModalOpen]);

  useEffect(() => {
    if (isSearchModalOpen) {
      setPage(0);
    }
  }, [isSearchModalOpen]);
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchText(searchText);
      setPage(0); // reset page when searching
    }, 500);

    return () => {
      clearTimeout(handler);
    };
  }, [searchText]);

  const loadData = async () => {
    try {
      // setRows([]);
      const payload = {
        sort: [{ field: sortfield, order: 'desc' }],
        filters: [
          {
            field: selectedHeader,
            value: debouncedSearchText,
            operator: 'beginswith',
            datatype: selectedHeader === specificColumn ? 'date' : 'string',
          },
        ],
        page: page,
        size: pageSize,
      };

      let response;
      if (queryParams) {
        // Pass queryParams as the third parameter
        response = await fetchRows(payload, config, queryParams);
      } else {
        response = await fetchRows(payload, config);
      }
      console.log('pagination', response);
      console.log('Search Response:', response?.data);
      setRows(response?.data || []);
      setRowCount(response?.totalCount || 0);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  const handleColumnHeaderClick = (params) => {
    setSelectedHeader(params.colDef.field);
    setSelectedHeaderName(params.colDef.headerName);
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
  const handleCloseModal = () => {
    setIsSearchModalOpen(false);
    setSelectionModel([]);
    setSelectedRowsMap({});
    setSearchText('');
    setPage(0);
  };

  return (
    <Modal
      open={isSearchModalOpen}
      sx={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
      }}
    >
      <DmBox
        sx={{
          p: 2,
          bgcolor: 'background.paper',
          width: '80%',
          margin: 'auto',
          maxHeight: '90vh',
          overflowY: 'auto',
          borderRadius: '16px',
          boxShadow: 24,
        }}
      >
        <DmBox
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            mb: 1,
          }}
        >
          <Typography variant="h6">{modalTitle}</Typography>

          <IconButton
            size="small"
            onClick={handleCloseModal}
            sx={{
              color: 'red',
              bgcolor: 'grey.200',
              '&:hover': {
                bgcolor: 'grey.400',
              },
            }}
          >
            <Close fontSize="small" />
          </IconButton>
        </DmBox>

        <DmTextfield
          inputRef={searchInputRef}
          value={searchText}
          autoFocus={true}
          onChange={(e) => setSearchText(e.target.value)}
          placeholder={`Search ${selectedHeaderName}...`}
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon fontSize="small" />
              </InputAdornment>
            ),
          }}
          sx={{ mb: 2 }}
        />

        <div style={{ height: 400, width: '100%' }}>
          <DataGrid
            key={page}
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
                // setIsSearchModalOpen(false);
                handleCloseModal();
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
            keepNonExistentRowsSelected
          />
        </div>

        {isSelect && (
          <DmBox
            sx={{
              display: 'flex',
              alignItems: 'center',
              mt: 2,
              flexWrap: 'wrap',
              justifyContent: 'center',
            }}
          >
            <DmButton
              variant="contained"
              onClick={handleSelectClick}
              disabled={selectionModel.length === 0}
              sx={{ width: '40%' }}
            >
              Select ({selectionModel.length})
            </DmButton>

            {selectedOrderNos.map((orderNo, index) => (
              <DmChip
                key={index}
                label={orderNo}
                size="small"
                sx={{
                  backgroundColor: 'primary.main',
                  color: 'text.secondary',
                  ml: 2,
                  mb: 1,
                  mt: 2,
                }}
              />
            ))}
          </DmBox>
        )}
      </DmBox>
    </Modal>
  );
}

export default DmSearchModal;
