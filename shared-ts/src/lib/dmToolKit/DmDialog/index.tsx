import React, { useEffect, useState } from 'react';
import {
  Box,
  Chip,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
} from '@mui/material';
import {
  DataGrid,
  GridColDef,
  GridRowId,
  GridColumnHeaderParams,
  GridRenderCellParams,
} from '@mui/x-data-grid';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';
import CheckIcon from '@mui/icons-material/Check';
import DmBox from '../DmBox';
import DmTextfield from '../DmTextfield';

interface DmDialogProps<T extends { id: string | number }> {
  open: boolean;
  onClose: () => void;
  onSelect: (selectedRows: T[]) => void;
  searchColumns: GridColDef<T>[];
  fetchRows?: (payload: unknown) => Promise<{
    data: T[];
    totalCount: number;
  }>;
  triggerElement?: React.ReactNode;
  isMobile?: boolean;
  dialogTitle?: string;
  isSelect?: boolean;
  sortfield?: string;
  specificColumn?: string;
  position?: 'center' | 'bottom';
  getRowId?: (row: T) => string | number;
  getRowIdentifier?: (row: T) => string | number;
  selectedItems?: T[];
  selectedIdentifierName?: keyof T;
}

function DmDialog<T extends { id: string | number }>({
  open,
  onClose,
  onSelect,
  searchColumns,
  fetchRows,
  triggerElement,
  isMobile = false,
  dialogTitle = '',
  isSelect = false,
  sortfield = '',
  specificColumn,
  position = 'center',
  getRowId = (row) => row.id,
  getRowIdentifier = (row) => row.id,
  selectedItems = [],
  selectedIdentifierName,
}: DmDialogProps<T>) {
  const [rows, setRows] = useState<T[]>([]);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(5);
  const [rowCount, setRowCount] = useState(0);
  const [searchText, setSearchText] = useState('');
  const [selectedHeader, setSelectedHeader] = useState(sortfield);
  const [selectionModel, setSelectionModel] = useState<GridRowId[]>([]);
  const [selectedRowsMap, setSelectedRowsMap] = useState<
    Record<GridRowId, T>
  >({});

  const columnCount = searchColumns.length + (isSelect ? 1 : 0);
  const dialogWidth = Math.min(800, Math.max(400, columnCount * 120));

  /* -------------------- Effects -------------------- */

  useEffect(() => {
    if (!open) return;

    const map: Record<GridRowId, T> = {};
    const model: GridRowId[] = [];

    selectedItems.forEach((item) => {
      const id = getRowIdentifier(item);
      map[id] = item;
      model.push(id);
    });

    setSelectedRowsMap(map);
    setSelectionModel(model);
  }, [open, selectedItems, getRowIdentifier]);

  useEffect(() => {
    if (!open || rows.length === 0) return;

    setSelectedRowsMap((prev) => {
      const next = { ...prev };
      rows.forEach((row) => {
        const id = getRowIdentifier(row);
        if (selectionModel.includes(id)) {
          next[id] = row;
        }
      });
      return next;
    });
  }, [rows, open, selectionModel, getRowIdentifier]);

  useEffect(() => {
    if (open) loadData();
  }, [open, searchText, page, pageSize]);

  useEffect(() => {
    if (open) setPage(0);
  }, [open]);

  /* -------------------- Data -------------------- */

  const loadData = async () => {
    if (!fetchRows) return;

    const payload = {
      sort: [{ field: sortfield, order: 'asc' }],
      filters: [
        {
          field: selectedHeader,
          value: searchText,
          operator: 'beginswith',
          datatype:
            selectedHeader === specificColumn ? 'date' : 'string',
        },
      ],
      page,
      size: pageSize,
    };

    const response = await fetchRows(payload);
    setRows(response.data);
    setRowCount(response.totalCount);
  };

  /* -------------------- Handlers -------------------- */

  const handleColumnHeaderClick = (
    params: GridColumnHeaderParams
  ) => {
    setSelectedHeader(params.colDef.field);
  };

  const handleSelectClick = () => {
    onSelect(selectionModel.map((id) => selectedRowsMap[id]));
    handleClose();
  };

  const handleClose = () => {
    onClose();
    setSelectionModel([]);
    setSelectedRowsMap({});
    setSearchText('');
  };

  const handleRowClick = (row: T) => {
    if (!isSelect) {
      onSelect([row]);
      handleClose();
    }
  };

  const selectedIdentifiers: React.ReactNode[] =
    selectedIdentifierName
      ? Object.values(selectedRowsMap).map((row) =>
          String(row[selectedIdentifierName])
        )
      : [];

  /* -------------------- Columns -------------------- */

  const columns: GridColDef<T>[] = [
    ...(isSelect
      ? ([
          {
            field: '__select__',
            headerName: '',
            width: 50,
            sortable: false,
            filterable: false,
            disableColumnMenu: true,
            renderHeader: () => {
              const allSelected =
                rows.length > 0 &&
                selectionModel.length === rows.length;

              return (
                <input
                  type="checkbox"
                  checked={allSelected}
                  onChange={(e) => {
                    if (e.target.checked) {
                      const model = rows.map(getRowIdentifier);
                      setSelectionModel(model);
                      setSelectedRowsMap(
                        rows.reduce((acc, row) => {
                          acc[getRowIdentifier(row)] = row;
                          return acc;
                        }, {} as Record<GridRowId, T>)
                      );
                    } else {
                      setSelectionModel([]);
                      setSelectedRowsMap({});
                    }
                  }}
                />
              );
            },
            renderCell: (
              params: GridRenderCellParams<T>
            ) => {
              const id = getRowIdentifier(params.row);
              return (
                <input
                  type="checkbox"
                  checked={selectionModel.includes(id)}
                  onChange={(e) => {
                    setSelectionModel((prev) =>
                      e.target.checked
                        ? [...prev, id]
                        : prev.filter((x) => x !== id)
                    );

                    setSelectedRowsMap((prev) => {
                      const next = { ...prev };
                      e.target.checked
                        ? (next[id] = params.row)
                        : delete next[id];
                      return next;
                    });
                  }}
                />
              );
            },
          },
        ] as GridColDef<T>[])
      : []),
    ...searchColumns.map((col) => ({
      ...col,
      width: col.width ?? 120,
      headerClassName:
        col.field === selectedHeader
          ? 'selected-header'
          : '',
      cellClassName: 'compact-cell',
      renderCell: (
        params: GridRenderCellParams<T>
      ) => <>{params.value ?? ''}</>,
    })),
  ];

  /* -------------------- JSX -------------------- */

  return (
    <>
      {triggerElement}

      <Dialog
        open={open}
        onClose={handleClose}
        fullWidth
        maxWidth={false}
        sx={{
          '& .MuiDialog-paper': {
            width: dialogWidth,
            maxWidth: '95vw',
          },
          ...(position === 'bottom' && {
            '& .MuiDialog-container': {
              alignItems: 'flex-end',
            },
          }),
        }}
      >
        <DialogTitle
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
          }}
        >
          {dialogTitle}
          <Box>
            {isSelect && (
              <IconButton onClick={handleSelectClick}>
                <CheckIcon />
              </IconButton>
            )}
            <IconButton onClick={handleClose}>
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent>
          <DmTextfield
            value={searchText}
            onChange={(e) =>
              setSearchText(e.target.value)
            }
            placeholder={`Search ${dialogTitle}`}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <SearchIcon />
                </InputAdornment>
              ),
            }}
          />

          <div style={{ height: 300 }}>
            <DataGrid
              rows={rows}
              columns={columns}
              getRowId={getRowId}
              pagination
              paginationMode="server"
              rowCount={rowCount}
              paginationModel={{ page, pageSize }}
              onPaginationModelChange={(m) => {
                setPage(m.page);
                setPageSize(m.pageSize);
              }}
              onRowClick={({ row }) =>
                handleRowClick(row)
              }
              onColumnHeaderClick={
                handleColumnHeaderClick
              }
              disableRowSelectionOnClick
            />
          </div>

          {isSelect && selectedIdentifiers.length > 0 && (
            <DmBox sx={{ mt: 1, gap: 0.5 }}>
              {selectedIdentifiers.map((v, i) => (
                <Chip key={i} label={v} size="small" />
              ))}
            </DmBox>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

export default DmDialog;
