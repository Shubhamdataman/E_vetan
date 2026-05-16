import {
  DataGrid,
  GridColDef,
  GridRowId,
  GridRenderCellParams,
  GridColumnHeaderParams,
} from '@mui/x-data-grid';
import { useEffect, useRef, useState } from 'react';
import { InputAdornment, Modal, Typography, IconButton } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import DmBox from '../DmBox';
import DmTextfield from '../DmTextfield';
import DmButton from '../DmButton';

interface DmSearchModalProps<T> {
  isSearchModalOpen: boolean;
  setIsSearchModalOpen: (value: boolean) => void;
  searchColumns: GridColDef[];
  selectLinkedUserClick: (rows: T[] | T) => void;
  modalTitle: string;
  specificColumn?: string;
  sortfield: string;
  headerName?: string;
  isSelect?: boolean;
  fetchRows: (
    payload: any,
    config?: any,
    queryParams?: any
  ) => Promise<{ data: T[]; totalCount: number }>;
  getRowId: (row: T) => GridRowId;
  idField?: keyof T;
  config?: any;
  queryParams?: any;
}

function DmSearchModal<T extends Record<string, any>>({
  isSearchModalOpen,
  setIsSearchModalOpen,
  searchColumns,
  selectLinkedUserClick,
  modalTitle,
  specificColumn,
  sortfield,
  headerName = 'Name',
  isSelect = false,
  fetchRows,
  getRowId,
  idField = 'id',
  config,
  queryParams,
}: DmSearchModalProps<T>) {
  const [rows, setRows] = useState<T[]>([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [rowCount, setRowCount] = useState(0);

  const [searchText, setSearchText] = useState('');
  const [debouncedSearchText, setDebouncedSearchText] = useState('');

  const [selectedHeader, setSelectedHeader] = useState(sortfield);
  const [selectedHeaderName, setSelectedHeaderName] =
    useState(headerName);

  const [selectionModel, setSelectionModel] = useState<GridRowId[]>([]);
  const [selectedRowsMap, setSelectedRowsMap] =
    useState<Record<GridRowId, T>>({});

  const searchInputRef = useRef<HTMLInputElement | null>(null);

  // 🔹 Debounce Search
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearchText(searchText);
      setPage(0);
    }, 500);

    return () => clearTimeout(handler);
  }, [searchText]);

  // 🔹 Load Data
  useEffect(() => {
    if (isSearchModalOpen) {
      loadData();
    }
  }, [debouncedSearchText, page, pageSize, isSearchModalOpen]);

  const loadData = async () => {
    try {
      const payload = {
        sort: [{ field: sortfield, order: 'desc' }],
        filters: [
          {
            field: selectedHeader,
            value: debouncedSearchText,
            operator: 'beginswith',
            dataType:
              selectedHeader === specificColumn ? 'date' : 'string',
          },
        ],
        page,
        size: pageSize,
      };

      const response = queryParams
        ? await fetchRows(payload, config, queryParams)
        : await fetchRows(payload, config);

      setRows(response?.data || []);
      setRowCount(response?.totalCount || 0);
    } catch (error) {
      console.error('Error loading data:', error);
    }
  };

  // 🔹 Close Modal Cleanly
  const handleCloseModal = () => {
    setIsSearchModalOpen(false);
    setSelectionModel([]);
    setSelectedRowsMap({});
    setSearchText('');
    setPage(0);
  };

  // 🔹 Column Click
  const handleColumnHeaderClick = (
    params: GridColumnHeaderParams
  ) => {
    setSelectedHeader(params.colDef.field);
    setSelectedHeaderName(params.colDef.headerName ?? '');
  };

  // 🔹 Multi Select Confirm
  const handleSelectClick = () => {
    if (selectionModel.length > 0) {
      const selectedRows = selectionModel.map(
        (id) => selectedRowsMap[id]
      );
      selectLinkedUserClick(selectedRows);
      handleCloseModal();
    }
  };

  // 🔹 Columns
  const columns: GridColDef[] = [
    ...(isSelect
      ? [
        {
          field: 'select',
          headerName: '',
          width: 50,
          sortable: false,
          renderCell: (params: GridRenderCellParams<T>) => {
            const id = getRowId(params.row);

            return (
              <input
                type="checkbox"
                checked={selectionModel.includes(id)}
                onChange={(e) => {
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
            );
          },
        },
      ]
      : []),
    ...searchColumns.map((col) => ({
      ...col,
      headerClassName:
        col.field === selectedHeader ? 'selected-header' : '',
    })),
  ];

  const selectedNames = Object.values(selectedRowsMap).map(
    (row) => row?.name
  );

  return (
    <Modal
      open={isSearchModalOpen}
      onClose={handleCloseModal}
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
          <IconButton size="small"
            onClick={handleCloseModal}
            sx={{
              color: 'red',
              bgcolor: 'grey.200',
              '&:hover': {
                bgcolor: 'grey.400',
              },
            }}
          >
            <CloseIcon fontSize="small" />
          </IconButton>
        </DmBox>

        <DmTextfield
          inputRef={searchInputRef}
          value={searchText}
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
          autoFocus={true}
        />
        <div style={{ height: 400, width: '100%' }}>
          <DataGrid
            key={page}
            rows={rows}
            columns={columns}
            getRowId={getRowId}
            pagination
            paginationMode="server"
            rowCount={rowCount}
            paginationModel={{ page, pageSize }}
            onPaginationModelChange={(model) => {
              if (model.pageSize !== pageSize) {
                setPageSize(model.pageSize);
                setPage(0);
              } else {
                setPage(model.page);
              }
            }}
            rowHeight={40}
            columnHeaderHeight={35}
            pageSizeOptions={[5, 10, 15]}
            getRowClassName={(params) => {
              return params.indexRelativeToCurrentPage % 2 === 0
                ? 'even-row'
                : 'odd-row';
            }}
            onRowClick={(params) => {
              if (!isSelect) {
                selectLinkedUserClick(params.row);
                handleCloseModal();
              }
            }}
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
            onColumnHeaderClick={handleColumnHeaderClick}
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
          <DmButton
            variant="contained"
            onClick={handleSelectClick}
            disabled={!selectionModel.length}
          >
            Select ({selectionModel.length})
          </DmButton>
          //  {selectedOrderNos.map((orderNo, index) => (
          //               <DmChip
          //                 key={index}
          //                 label={orderNo}
          //                 size="small"
          //                 sx={{
          //                   backgroundColor: 'primary.main',
          //                   color: 'text.secondary',
          //                   ml: 2,
          //                   mb: 1,
          //                   mt: 2,
          //                 }}
          //               />
          //             ))}
        )}
      </DmBox>
    </Modal>
  );
}

export default DmSearchModal;
