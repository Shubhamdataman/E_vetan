import {
  Container,
  CssBaseline,
  Grid,
  LinearProgress,
  Paper,
  ThemeProvider,
  Typography,
  Button,
  TextField,
  Stack,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  IconButton,
  Chip,
} from '@mui/material';
import { theme } from '../../Transaction/utils';
import {
  DmAutocomplete,
  DmBox,
  DmConfirmationModal,
  DmSearchModal,
  DmTopBar,
  findMenuItem,
  ModifyReason,
  showToast,
  useAuthContext,
  validateNumber,
} from '@dataman-erp/shared-ts';
import { ModeType, MODES } from '../../../components/ENUMS-TS/index';
import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useDmContext } from '@dataman-erp/shared';
import { DataGrid } from '@mui/x-data-grid';
import {
  deleteProfessionalTaxRecord,
  findProfessionalTaxRecordsWithFull,
  getGenders,
  getModifyHistoryApi,
  getModifyReasons,
  getStates,
  ModifyHistoryItem,
  ModifyReasonMdlDTO,
  ModifyReasonOption,
  moveProfessionalTaxRecord,
  ProfessionalTaxFindResponse,
  ProfessionalTaxRecord,
  saveProfessionalTaxRecordWithFull,
} from '../../../services/ProfessionalTaxParameterApis/api';
import DeleteIcon from '@mui/icons-material/Delete';
import EditIcon from '@mui/icons-material/Edit';
import AddIcon from '@mui/icons-material/Add';

// ==================== INTERFACES ====================

export interface ProfessionalTaxRow {
  v_Sno: number;
  fromSalary: number;
  toSalary: number;
  tax: number;
}

interface FormDataState {
  state: { name: string; code: string };
  gender: { name: string; code: string };
  grdProfessionalTax_MdlList: ProfessionalTaxRow[];
  preparedBy?: string | null;
  preparedDt?: string | null;
  u_Name?: string | null;
  u_Entdt?: string | null;
  preparedInfo?: string | null;
  modifiedInfo?: string | null;
  modifyReasonMdlDTO?: any | null;
  v_Sno?: string | null;
}

interface RowInputState {
  fromSalary: string;
  toSalary: string;
  tax: string;
}

interface EditingRowState {
  v_Sno: number | null;
  fromSalary: string;
  toSalary: string;
  tax: string;
}

// ==================== MAIN COMPONENT ====================

function ProfessionalTaxParameter() {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;
  const controlPermission = permissionObj?.controlPermission || [];
  const { token } = useAuthContext();

  const config = {
    headers: {
      Authorization: token || '',
    },
  };

  // ========== STATE MANAGEMENT ==========
  const [mode, setMode] = useState<ModeType>(MODES.BROWSE);
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [isSaving, setIsSaving] = useState<boolean>(false);
  const [hasData, setHasData] = useState<boolean>(false);
  const [openCloseModal, setOpenCloseModal] = useState(false);
  const [content, setContent] = useState('');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [isDisabled, setIsDisabled] = useState<boolean>(true);
  const [states, setStates] = useState<{ name: string; code: string }[]>([]);
  const [genders, setGenders] = useState<{ name: string; code: string }[]>([]);

  const [formData, setFormData] = useState<FormDataState>({
    state: { name: '', code: '' },
    gender: { name: '', code: '' },
    grdProfessionalTax_MdlList: [],
    // Store additional fields from API response
    preparedBy: null,
    preparedDt: null,
    u_Name: null,
    u_Entdt: null,
    preparedInfo: null,
    modifiedInfo: null,
    modifyReasonMdlDTO: null,
    v_Sno: null,
  });

  const [openRowDialog, setOpenRowDialog] = useState(false);
  const [rowInput, setRowInput] = useState<RowInputState>({
    fromSalary: '',
    toSalary: '',
    tax: '',
  });
  const [rowErrors, setRowErrors] = useState<Partial<RowInputState>>({});

  // Row editing state
  const [isEditingRow, setIsEditingRow] = useState(false);
  const [editingRow, setEditingRow] = useState<EditingRowState>({
    v_Sno: null,
    fromSalary: '',
    toSalary: '',
    tax: '',
  });
  const [editingRowErrors, setEditingRowErrors] = useState<Partial<EditingRowState>>({});

  // Modify modal state
  const [modifyModal, setModifyModal] = useState<boolean>(false);
  const [selectedRow, setSelectedRow] = useState<string>('');
  const [modifyHistory, setModifyHistory] = useState<ModifyHistoryItem[]>([]);
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  const [modifyReasons, setModifyReasons] = useState<ModifyReasonOption[]>([]);

  const searchColumns = [
    { field: 'statename', headerName: 'State', flex: 1 },
    { field: 'gendername', headerName: 'Gender', flex: 1 },
  ];

  // ========== INITIALIZATION ==========
  useEffect(() => {
    fetchData();
  }, []);

  // ========== API CALLS ==========
  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [statesRes, genderRes] = await Promise.all([
        getStates(config),
        getGenders(config),
      ]);

      if (statesRes && Array.isArray(statesRes)) {
        setStates(statesRes.map(({ name, code }) => ({ name, code })));
      }
      if (genderRes && Array.isArray(genderRes)) {
        setGenders(genderRes.map(({ name, code }) => ({ name, code })));
      }
    } catch (error) {
      console.error('Error fetching data:', error);
      showToast('error', 'Error loading states and genders');
    } finally {
      setIsLoading(false);
    }
  };

  /**
   * Fetch records for search modal
   */
  const fetchRowsForSearch = async (payload: any, config: any) => {
    try {
      const response = await findProfessionalTaxRecordsWithFull(
        payload,
        config
      );

      // Handle both array and paginated response
      let data: ProfessionalTaxFindResponse[] = [];
      let totalCount = 0;

      if (Array.isArray(response)) {
        data = response;
        totalCount = response.length;
      } else if (response && 'data' in response) {
        data = response.data;
        totalCount = response.totalCount ? response.totalCount : response.data ? response.data.length : 0;
      }

      return { data, totalCount };
    } catch (error) {
      console.error('Search failed:', error);
      return { data: [], totalCount: 0 };
    }
  };

  /**
   * Get full record data by unique key and populate form
   */
  const moveRec = async (uniquekey: string) => {
    setSelectedRow(uniquekey);
    setIsLoading(true);
    try {
      const response = await moveProfessionalTaxRecord(uniquekey, config);

      if (response) {
        const matchedState = states.find((s) => s.code === response.stateCode) || {
          name: response.stateName,
          code: response.stateCode,
        };

        const matchedGender = genders.find((g) => g.code === response.genderCode) || {
          name: response.genderName,
          code: response.genderCode,
        };

        const convertedRows: ProfessionalTaxRow[] = response.grdProfessionalTax_MdlList
          ? response.grdProfessionalTax_MdlList.map((row: any) => ({
            v_Sno: Number(row.v_Sno),
            fromSalary: Number(parseFloat(row.fromSalary)),
            toSalary: Number(parseFloat(row.toSalary)),
            tax: Number(parseFloat(row.tax)),
          }))
          : [];

        // Populate form with all data
        setFormData({
          state: { name: matchedState.name, code: matchedState.code || '' },
          gender: { name: matchedGender.name, code: matchedGender.code || '' },
          grdProfessionalTax_MdlList: convertedRows,
          // Store additional fields from API response
          preparedBy: response.preparedBy,
          preparedDt: response.preparedDt,
          u_Name: response.u_Name,
          u_Entdt: response.u_Entdt,
          preparedInfo: response.preparedInfo,
          modifiedInfo: response.modifiedInfo,
          modifyReasonMdlDTO: response.modifyReasonMdlDTO,
          v_Sno: response.v_Sno,
        });

        // Switch to EDIT mode
        setMode(MODES.BROWSE);
        setIsDisabled(true);
        setHasData(true);
        showToast('success', 'Record loaded successfully');
      } else {
        showToast('error', 'Failed to fetch record details');
      }
    } catch (error) {
      console.error('Error fetching record:', error);
      showToast('error', 'Failed to fetch record details');
    } finally {
      setIsLoading(false);
    }
  };

  // ========== VALIDATION FUNCTIONS ==========

  /**
   * Check if salary ranges overlap with existing rows
   */
  const checkSalaryRangeOverlap = (
    fromSalary: number,
    toSalary: number,
    excludeRowSno?: number
  ): boolean => {
    return formData.grdProfessionalTax_MdlList.some((row) => {
      // Skip the row being edited
      if (excludeRowSno !== undefined && row.v_Sno === excludeRowSno) {
        return false;
      }

      // Check for overlap: (from1 <= from2 && from2 < to1) || (from1 < to2 && to2 <= to1)
      // Or more simply: NOT (to1 <= from2 || to2 <= from1)
      return !(toSalary <= row.fromSalary || row.toSalary <= fromSalary);
    });
  };

  const validateRowInput = (): boolean => {
    const errors: Partial<RowInputState> = {};
    const fromNum = Number(rowInput.fromSalary);
    const toNum = Number(rowInput.toSalary);

    // Check for zero values
    if (!rowInput.fromSalary) {
      errors.fromSalary = 'From Salary is required';
    } else if (isNaN(fromNum) || fromNum < 0) {
      errors.fromSalary = 'Enter valid amount';
    } else if (fromNum === 0) {
      errors.fromSalary = 'From Salary cannot be zero';
    }

    if (!rowInput.toSalary) {
      errors.toSalary = 'To Salary is required';
    } else if (isNaN(toNum) || toNum < 0) {
      errors.toSalary = 'Enter valid amount';
    } else if (toNum === 0) {
      errors.toSalary = 'To Salary cannot be zero';
    }

    if (!rowInput.tax) {
      errors.tax = 'Tax is required';
    } else if (isNaN(Number(rowInput.tax)) || Number(rowInput.tax) < 0) {
      errors.tax = 'Enter valid amount';
    }

    // Check From < To only if both are valid
    if (!errors.fromSalary && !errors.toSalary && fromNum >= toNum) {
      errors.fromSalary = 'From Salary must be less than To Salary';
    }

    // Check for overlapping ranges only if both are valid
    if (!errors.fromSalary && !errors.toSalary && checkSalaryRangeOverlap(fromNum, toNum)) {
      errors.fromSalary = 'Salary range overlaps with existing row';
    }

    setRowErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const validateEditingRowInput = (): boolean => {
    const errors: Partial<EditingRowState> = {};
    const fromNum = Number(editingRow.fromSalary);
    const toNum = Number(editingRow.toSalary);

    // Check for zero values
    if (!editingRow.fromSalary) {
      errors.fromSalary = 'From Salary is required';
    } else if (isNaN(fromNum) || fromNum < 0) {
      errors.fromSalary = 'Enter valid amount';
    } else if (fromNum === 0) {
      errors.fromSalary = 'From Salary cannot be zero';
    }

    if (!editingRow.toSalary) {
      errors.toSalary = 'To Salary is required';
    } else if (isNaN(toNum) || toNum < 0) {
      errors.toSalary = 'Enter valid amount';
    } else if (toNum === 0) {
      errors.toSalary = 'To Salary cannot be zero';
    }

    if (!editingRow.tax) {
      errors.tax = 'Tax is required';
    } else if (isNaN(Number(editingRow.tax)) || Number(editingRow.tax) < 0) {
      errors.tax = 'Enter valid amount';
    }

    // Check From < To only if both are valid
    if (!errors.fromSalary && !errors.toSalary && fromNum >= toNum) {
      errors.fromSalary = 'From Salary must be less than To Salary';
    }

    // Check for overlapping ranges (excluding current row being edited)
    if (!errors.fromSalary && !errors.toSalary && checkSalaryRangeOverlap(fromNum, toNum, editingRow.v_Sno || undefined)) {
      errors.fromSalary = 'Salary range overlaps with existing row';
    }

    setEditingRowErrors(errors);
    return Object.keys(errors).length === 0;
  };

  // ========== ROW MANAGEMENT ==========
  const handleAddRowClick = () => {
    if (!formData.state.code || !formData.gender.code) {
      showToast('warning', 'Please select State and Gender first');
      return;
    }
    setRowInput({ fromSalary: '', toSalary: '', tax: '' });
    setRowErrors({});
    setOpenRowDialog(true);
  };

  const handleAddRow = () => {
    if (!validateRowInput()) return;

    const newRow: ProfessionalTaxRow = {
      v_Sno: formData.grdProfessionalTax_MdlList.length + 1,
      fromSalary: Number(rowInput.fromSalary),
      toSalary: Number(rowInput.toSalary),
      tax: Number(rowInput.tax),
    };

    setFormData((prev) => ({
      ...prev,
      grdProfessionalTax_MdlList: [...prev.grdProfessionalTax_MdlList, newRow],
    }));

    setOpenRowDialog(false);
    setRowInput({ fromSalary: '', toSalary: '', tax: '' });
    showToast('success', 'Row added successfully');
  };

  const handleCloseRowDialog = () => {
    setOpenRowDialog(false);
    setRowInput({ fromSalary: '', toSalary: '', tax: '' });
    setRowErrors({});
  };

  // ========== ROW EDITING ==========
  const handleEditRowClick = (row: ProfessionalTaxRow) => {
    setIsEditingRow(true);
    setEditingRow({
      v_Sno: row.v_Sno,
      fromSalary: String(row.fromSalary),
      toSalary: String(row.toSalary),
      tax: String(row.tax),
    });
    setEditingRowErrors({});
  };

  const handleSaveEditRow = () => {
    if (!validateEditingRowInput()) return;

    setFormData((prev) => ({
      ...prev,
      grdProfessionalTax_MdlList: prev.grdProfessionalTax_MdlList.map((row) =>
        row.v_Sno === editingRow.v_Sno
          ? {
            ...row,
            fromSalary: Number(editingRow.fromSalary),
            toSalary: Number(editingRow.toSalary),
            tax: Number(editingRow.tax),
          }
          : row
      ),
    }));

    setIsEditingRow(false);
    setEditingRow({ v_Sno: null, fromSalary: '', toSalary: '', tax: '' });
    showToast('success', 'Row updated successfully');
  };

  const handleCancelEditRow = () => {
    setIsEditingRow(false);
    setEditingRow({ v_Sno: null, fromSalary: '', toSalary: '', tax: '' });
    setEditingRowErrors({});
  };

  const handleDeleteRow = (sno: number) => {
    setFormData((prev) => ({
      ...prev,
      grdProfessionalTax_MdlList: prev.grdProfessionalTax_MdlList
        .filter((row) => row.v_Sno !== sno)
        .map((row, index) => ({ ...row, v_Sno: index + 1 })),
    }));
    showToast('success', 'Row deleted successfully');
  };

  // ========== FORM ACTIONS ==========
  const handleAutoCompleteChange = (
    field: string,
    newValue: { name: string; code: string } | null
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: newValue || { name: '', code: '' },
    }));
  };

  const handleAction = (action: string) => {
    switch (action) {
      case 'Add':
        // Reset form for new entry
        setFormData({
          state: { name: '', code: '' },
          gender: { name: '', code: '' },
          grdProfessionalTax_MdlList: [],
        });
        setMode(MODES.ADD);
        setIsDisabled(false);
        setHasData(false);
        break;
      case 'Save':
        if (formData.grdProfessionalTax_MdlList.length === 0) {
          showToast('warning', 'Please add at least one row');
          return;
        }

        if (hasData) {
          setModifyModal(true);
        } else {
          setOpenCloseModal(true);
          setContent('process the record');
        }
        break;
      case 'Cancel':
        setMode(MODES.BROWSE);
        setIsDisabled(true);
        setFormData({
          state: { name: '', code: '' },
          gender: { name: '', code: '' },
          grdProfessionalTax_MdlList: [],
        });
        setHasData(false);
        break;
      case 'Edit':
        setMode(MODES.EDIT);
        setIsDisabled(false);
        break;
      case 'Delete':
        if (mode === MODES.BROWSE && hasData) {
          setModifyModal(true);
        }
        break;
      default:
        break;
    }
  };

  /**
   * Build payload for save/edit
   * On first save: send null for fields not present
   * On edit: send all stored fields
   */
  const buildPayload = () => {
    return {
      // Required fields
      stateCode: formData.state.code,
      stateName: formData.state.name,
      genderCode: formData.gender.code,
      genderName: formData.gender.name,

      // Fields from API (send null on first create, send stored values on edit)
      v_Sno: formData.v_Sno || null,
      preparedBy: formData.preparedBy || null,
      preparedDt: formData.preparedDt || null,
      u_Name: formData.u_Name || null,
      u_Entdt: formData.u_Entdt || null,
      preparedInfo: formData.preparedInfo || null,
      modifiedInfo: formData.modifiedInfo || null,
      modifyReasonMdlDTO: formData.modifyReasonMdlDTO || null,

      // Convert row data: numbers to strings for API
      grdProfessionalTax_MdlList: formData.grdProfessionalTax_MdlList.map(
        (row) => ({
          v_Sno: String(row.v_Sno),
          fromSalary: String(row.fromSalary),
          toSalary: String(row.toSalary),
          tax: String(row.tax),
        })
      ),
    };
  };

  const handleCloseModal = async (state: boolean) => {
    if (state === false) {
      setOpenCloseModal(false);
    } else {
      if (content === 'process the record') {
        setIsSaving(true);
        await handleSave();
      }
      // if (content === 'You want to close.') {
      // handleClose();
      // }
      setOpenCloseModal(false);
    }
  };
  const handleReset = () => {
    setFormData({
      state: { name: '', code: '' },
      gender: { name: '', code: '' },
      grdProfessionalTax_MdlList: [],
      preparedBy: null,
      preparedDt: null,
      u_Name: null,
      u_Entdt: null,
      preparedInfo: null,
      modifiedInfo: null,
      modifyReasonMdlDTO: null,
      v_Sno: null,
    });
    setHasData(false);
  };
  const handleSave = async () => {
    try {
      const payload = buildPayload();
      console.log('Sending payload:', payload);

      const saveRes = await saveProfessionalTaxRecordWithFull(payload, config);
      if (saveRes?.status === 'success') {
        const firstSuccess: any = saveRes?.info?.[0];

        const message = firstSuccess
          ? `${firstSuccess.description}`
          : 'Something went wrong';
        showToast('success', message);
        handleReset();
        setMode(MODES.BROWSE);
        handleModifyClose();
        setIsDisabled(true);
      }
      if (saveRes?.status === 'fail') {
        const firstError: any = saveRes?.error?.[0];

        const message = firstError
          ? `${firstError.code} - ${firstError.description}`
          : 'Something went wrong';

        showToast('error', message);
      }

    } catch (error) {
      console.error('Error saving record:', error);
      showToast('error', 'Error processing record');
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    // Implement delete logic here (if applicable)
    try {
      const deleteReason: ModifyReasonMdlDTO = formData.modifyReasonMdlDTO;
      const deleteResponse = await deleteProfessionalTaxRecord(
        selectedRow,
        deleteReason,
        config
      );

      if (deleteResponse?.status === 'success') {
        const firstSuccess: any = deleteResponse?.info?.[0];

        const message = firstSuccess
          ? `${firstSuccess.description}`
          : 'Something went wrong';
        showToast('success', message);
        setMode(MODES.BROWSE);
        setIsDisabled(true);
        handleReset();
        handleModifyClose();
      }
      if (deleteResponse?.status === 'fail') {
        const firstError: any = deleteResponse?.error?.[0];

        const message = firstError
          ? `${firstError.code} - ${firstError.description}`
          : 'Something went wrong';

        showToast('error', message);
        handleModifyClose();
      }

    } catch (error) {
      console.error('Error deleting record:', error);
      showToast('error', 'Failed to delete record');
    }
  };

  // ========== UI COMPONENTS ==========
  const NoRecordsOverlay = () => (
    <DmBox
      sx={{
        height: '100%',
        minHeight: 150,
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 2,
        color: '#9db4c0',
      }}
    >
      <Typography variant="subtitle1" fontWeight={600} color="inherit">
        No Records Added
      </Typography>
      <Typography variant="caption" color="inherit">
        Click "Add Row" button to add salary tax records
      </Typography>
    </DmBox>
  );

  const columns = [
    {
      field: 'v_Sno',
      headerName: 'S.No',
      width: 70,
      headerAlign: 'center' as const,
      align: 'center' as const,
      renderCell: (params: any) => (
        <Chip
          label={params.value}
          size="small"
          color="primary"
          variant="outlined"
        />
      ),
    },
    {
      field: 'fromSalary',
      headerName: 'From Salary',
      flex: 1,
      minWidth: 120,
      headerAlign: 'center' as const,
      align: 'right' as const,
      renderCell: (params: any) => `${params.value?.toLocaleString()}`,
    },
    {
      field: 'toSalary',
      headerName: 'To Salary',
      flex: 1,
      minWidth: 120,
      headerAlign: 'center' as const,
      align: 'right' as const,
      renderCell: (params: any) => `${params.value?.toLocaleString()}`,
    },
    {
      field: 'tax',
      headerName: 'Tax',
      flex: 1,
      minWidth: 100,
      headerAlign: 'center' as const,
      align: 'right' as const,
      renderCell: (params: any) => `${params.value?.toLocaleString()}`,
    },
    {
      field: 'actions',
      headerName: 'Actions',
      width: 130,
      headerAlign: 'center' as const,
      align: 'center' as const,
      sortable: false,
      filterable: false,
      renderCell: (params: any) => (
        <Stack direction="row" spacing={0.5}>
          <IconButton
            size="small"
            color="primary"
            onClick={() => handleEditRowClick(params.row)}
            disabled={isDisabled}
            title="Edit row"
          >
            <EditIcon fontSize="small" />
          </IconButton>
          <IconButton
            size="small"
            color="error"
            onClick={() => handleDeleteRow(params.row.v_Sno)}
            disabled={isDisabled}
            title="Delete row"
          >
            <DeleteIcon fontSize="small" />
          </IconButton>
        </Stack>
      ),
    },
  ];

  const handleModifyClose = () => {
    setModifyModal(false);
  };

  const handleModifySubmit = async () => {
    if (mode === MODES.BROWSE) {
      handleDelete();
      return;
    }
    await handleSave();
  };

  const callModifyReasonHistoryApis = async (id: string | number) => {
    console.log('callModifyReasonHistoryApis', id);
    try {
      const code =
        typeof id === 'string' || typeof id === 'number'
          ? id.toString()
          : selectedRow;
      if (code) {
        const response = await getModifyHistoryApi(code, config);
        console.log('getModifyHistoryApi', response);
        if (Array.isArray(response)) {
          const mappedData =
            response?.map((item, index) => ({
              id: String(index + 1),
              reason: item?.modifyReason || '',
              remark: item?.remark || '',
              mode: item?.mode || '',
              dateTime: item?.dateTime || '',
              userName: item?.userName || '',
              accountUnit: item.siteSName || '',
            })) || [];
          setModifyHistory(mappedData);
        }
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchModifyReasons = async () => {
    try {
      const res = (await getModifyReasons(config));
      const data = Array.isArray(res) ? res : res?.data || [];
      if (data.length > 0) {
        setModifyReasons(data);
      }
    } catch (error) {
      console.log('Error fetching modify reasons:', error);
      setModifyReasons([]);
    }
  };

  const handleModifyChange = (data: any) => {
    console.log('Modify data:', data);
    const modifyData = {
      keyCode: data.reason?.code || '',
      keyValue: data.reason?.name || '',
      remark: data?.remark,
      mode: mode === MODES.EDIT ? 'UPDATE' : 'DELETE',
      lstCancelReason: null,
    };
    setFormData((prev) => ({
      ...prev,
      modifyReasonMdlDTO: modifyData,
    }));
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <DmBox
        sx={{ flexGrow: 1, backgroundColor: '#f5f7fa', minHeight: '100vh' }}
      >
        {(isLoading || isSaving) && (
          <LinearProgress
            sx={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              zIndex: 9999,
            }}
          />
        )}

        <DmTopBar
          title="Professional Tax Parameter"
          mode={mode as ModeType}
          onAction={handleAction}
          onSearchClick={() => setIsSearchModalOpen(true)}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={topBarPermission}
          controlPermission={controlPermission}
          saveButtonLabel="Process"
        />
        <Container maxWidth="lg" sx={{ mt: 3, pb: 4 }}>
          <Paper
            elevation={3}
            sx={{
              borderRadius: 2,
              overflow: 'hidden',
              boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
              background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)',
            }}
          >
            <DmBox sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
              <Grid container spacing={3}>
                <Grid item xs={12} sm={6} md={6}>
                  <DmAutocomplete
                    options={states}
                    size="small"
                    getOptionLabel={(option) => option.name}
                    value={formData.state}
                    onChange={(_, newValue) =>
                      handleAutoCompleteChange('state', newValue)
                    }
                    renderOption={(props, option) => (
                      <li {...props} key={option.code}>
                        {option.name}
                      </li>
                    )}
                    fullWidth
                    disabled={isDisabled}
                    textFieldProps={{
                      label: 'State',
                      variant: 'outlined',
                      required: true,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '&:hover fieldset': {
                          borderColor: '#a6becaff',
                        },
                      },
                    }}
                  />
                </Grid>
                <Grid item xs={12} sm={6} md={6}>
                  <DmAutocomplete
                    options={genders}
                    size="small"
                    getOptionLabel={(option) => option.name}
                    value={formData.gender}
                    onChange={(_, newValue) =>
                      handleAutoCompleteChange('gender', newValue)
                    }
                    renderOption={(props, option) => (
                      <li {...props} key={option.code}>
                        {option.name}
                      </li>
                    )}
                    fullWidth
                    disabled={isDisabled}
                    textFieldProps={{
                      label: 'Gender',
                      variant: 'outlined',
                      required: true,
                    }}
                    sx={{
                      '& .MuiOutlinedInput-root': {
                        borderRadius: '8px',
                        '&:hover fieldset': {
                          borderColor: '#a6becaff',
                        },
                      },
                    }}
                  />
                </Grid>

                {/* Add Row Button */}
                <Grid item xs={12} sm={12} md={12}>
                  <Stack
                    direction="row"
                    justifyContent="space-between"
                    alignItems="center"
                  >
                    <Typography
                      variant="subtitle2"
                      fontWeight={600}
                      sx={{ color: '#1a3a52' }}
                    >
                      Tax Brackets ({formData.grdProfessionalTax_MdlList.length}
                      )
                    </Typography>
                    <Button
                      variant="contained"
                      startIcon={<AddIcon />}
                      onClick={handleAddRowClick}
                      disabled={isDisabled}
                      sx={{
                        borderRadius: '8px',
                        textTransform: 'none',
                        fontWeight: 600,
                        background:
                          'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
                        '&:hover': {
                          boxShadow: '0 4px 12px rgba(25, 118, 210, 0.4)',
                        },
                        '&:disabled': {
                          background: '#ccc',
                        },
                      }}
                    >
                      Add Row
                    </Button>
                  </Stack>
                </Grid>

                {/* DataGrid */}
                <Grid item xs={12} sm={12} md={12}>
                  <DmBox
                    sx={{
                      width: '100%',
                      minHeight: 250,
                      mt: 2,
                      position: 'relative',
                      borderRadius: '8px',
                      overflow: 'hidden',
                      border: '1px solid #e8eef5',
                    }}
                  >
                    <DataGrid
                      rows={formData.grdProfessionalTax_MdlList}
                      columns={columns}
                      getRowId={(row) => row.v_Sno}
                      rowHeight={40}
                      pageSizeOptions={[5, 10, 25]}
                      slots={{
                        noRowsOverlay: NoRecordsOverlay,
                      }}
                      sx={{
                        minHeight: 250,
                        '& .MuiDataGrid-columnHeaders': {
                          backgroundColor: '#e3f2fd',
                          borderBottom: '2px solid #90caf9',
                        },
                        '& .MuiDataGrid-columnHeader': {
                          backgroundColor: '#e3f2fd',
                          minHeight: 40,
                          maxHeight: 40,
                          paddingY: 1,
                        },
                        '& .MuiDataGrid-columnHeaderTitle': {
                          color: '#1565c0',
                          fontWeight: 700,
                          fontSize: '13px',
                        },

                        /* ===== ROW DATA ===== */
                        '& .MuiDataGrid-row': {
                          maxHeight: 40,
                          minHeight: 40,
                          '&:hover': {
                            backgroundColor: '#f5f5f5',
                          },
                          '&.even-row': {
                            backgroundColor: '#fafafa',
                          },
                        },
                        '& .MuiDataGrid-cell': {
                          fontSize: '12px',
                          paddingY: '2px',
                          color: '#424242',
                        },
                        '& .MuiDataGrid-footerContainer': {
                          backgroundColor: '#f5f5f5',
                          borderTop: '1px solid #e8eef5',
                          minHeight: 40,
                        },
                        '& .MuiTablePagination-root': {
                          color: '#424242',
                          fontSize: '12px',
                        },
                        '& .MuiDataGrid-root': {
                          border: 'none',
                        },
                      }}
                      hideFooterSelectedRowCount
                      disableColumnFilter
                      disableColumnMenu
                      disableColumnSelector
                      disableColumnResize
                      disableColumnSorting
                    />
                  </DmBox>
                </Grid>
              </Grid>
            </DmBox>
          </Paper>
        </Container>
      </DmBox>

      {/* Row Input Dialog */}
      <Dialog
        open={openRowDialog}
        onClose={handleCloseRowDialog}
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
            background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
            color: 'white',
            fontWeight: 700,
            fontSize: '16px',
          }}
        >
          Add Tax Bracket Row
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={2.5} sx={{ mt: 2 }}>
            <TextField
              label="From Salary"
              fullWidth
              size="small"
              value={rowInput.fromSalary}
              onChange={(e) => {
                if (validateNumber(e.target.value, 9, 2)) {
                  setRowInput((prev) => ({
                    ...prev,
                    fromSalary: e.target.value,
                  }));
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
            <TextField
              label="To Salary"
              fullWidth
              size="small"
              value={rowInput.toSalary}
              onChange={(e) => {
                if (validateNumber(e.target.value, 9, 2)) {
                  setRowInput((prev) => ({
                    ...prev,
                    toSalary: e.target.value,
                  }));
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
            <TextField
              label="Tax Amount"
              fullWidth
              size="small"
              value={rowInput.tax}
              onChange={(e) => {
                if (validateNumber(e.target.value, 9, 2)) {
                  setRowInput((prev) => ({ ...prev, tax: e.target.value }));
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
            onClick={handleCloseRowDialog}
            variant="outlined"
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleAddRow}
            variant="contained"
            sx={{
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #1976d2 0%, #1565c0 100%)',
            }}
          >
            Add Row
          </Button>
        </DialogActions>
      </Dialog>

      {/* Edit Row Dialog */}
      <Dialog
        open={isEditingRow}
        onClose={handleCancelEditRow}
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
            background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
            color: 'white',
            fontWeight: 700,
            fontSize: '16px',
          }}
        >
          Edit Tax Bracket Row
        </DialogTitle>
        <DialogContent sx={{ pt: 3 }}>
          <Stack spacing={2.5} sx={{ mt: 2 }}>
            <TextField
              label="From Salary"
              fullWidth
              size="small"
              value={editingRow.fromSalary}
              onChange={(e) => {
                if (validateNumber(e.target.value, 9, 2)) {
                  setEditingRow((prev) => ({
                    ...prev,
                    fromSalary: e.target.value,
                  }));
                }
              }}
              error={!!editingRowErrors.fromSalary}
              helperText={editingRowErrors.fromSalary}
              placeholder="Enter minimum salary (cannot be zero)"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                },
              }}
            />
            <TextField
              label="To Salary"
              fullWidth
              size="small"
              value={editingRow.toSalary}
              onChange={(e) => {
                if (validateNumber(e.target.value, 9, 2)) {
                  setEditingRow((prev) => ({
                    ...prev,
                    toSalary: e.target.value,
                  }));
                }
              }}
              error={!!editingRowErrors.toSalary}
              helperText={editingRowErrors.toSalary}
              placeholder="Enter maximum salary (cannot be zero)"
              sx={{
                '& .MuiOutlinedInput-root': {
                  borderRadius: '8px',
                },
              }}
            />
            <TextField
              label="Tax Amount"
              fullWidth
              size="small"
              value={editingRow.tax}
              onChange={(e) => {
                if (validateNumber(e.target.value, 9, 2)) {
                  setEditingRow((prev) => ({ ...prev, tax: e.target.value }));
                }
              }}
              error={!!editingRowErrors.tax}
              helperText={editingRowErrors.tax}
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
            onClick={handleCancelEditRow}
            variant="outlined"
            sx={{ borderRadius: '8px', textTransform: 'none', fontWeight: 600 }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleSaveEditRow}
            variant="contained"
            sx={{
              borderRadius: '8px',
              textTransform: 'none',
              fontWeight: 600,
              background: 'linear-gradient(135deg, #2196f3 0%, #1976d2 100%)',
            }}
          >
            Update Row
          </Button>
        </DialogActions>
      </Dialog>

      {/* Confirmation Modal */}
      <DmConfirmationModal
        state={content}
        openCloseModal={openCloseModal}
        handleCloseModal={handleCloseModal}
      />

      <DmSearchModal
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        modalTitle={'Search Professional Tax Records'}
        isSelect={false}
        selectLinkedUserClick={(row: any) => {
          if (!Array.isArray(row)) {
            moveRec(row?.uniquekey);
          }
        }}
        sortfield={'statename'}
        fetchRows={fetchRowsForSearch}
        getRowId={(row) => row.uniquekey}
        config={config}
        idField={'statename'}
        headerName="State"
      />

      <ModifyReason
        openCancelModel={modifyModal}
        handleCancelClose={handleModifyClose}
        selectedRow={selectedRow}
        onSubmit={handleModifySubmit}
        fetchHistory={callModifyReasonHistoryApis}
        historyRows={modifyHistory}
        historyLoading={historyLoading}
        fetchReason={fetchModifyReasons}
        modifyOptions={modifyReasons}
        handleModifyChange={(data) => handleModifyChange(data)}
      />
    </ThemeProvider>
  );
}

export default ProfessionalTaxParameter;
