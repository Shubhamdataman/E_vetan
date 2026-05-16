import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import { ModifyHistoryItem, ProfessionalTaxFormData, ProfessionalTaxRow, ProfessionalTaxState, RowErrors, RowInputState } from '../types';



// ==================== INITIAL STATE ====================

const initialFormData: ProfessionalTaxFormData = {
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
};

const initialRowInput: RowInputState = {
  fromSalary: '',
  toSalary: '',
  tax: '',
};

const initialState: ProfessionalTaxState = {
  formData: initialFormData,
  states: [],
  genders: [],
  modifyReasons: [],
  isRowDialogOpen: false,
  rowDialogMode: 'add',
  rowInput: initialRowInput,
  rowErrors: {},
  editingRowSno: null,
  modifyModal: false,
  selectedRow: '',
  modifyHistory: [],
  mode: 'Browse',
  isLoading: false,
  isSaving: false,
  isSearchModalOpen: false,
  hasData: false,
  isDisabled: true,
  historyLoading: false,
};

// ==================== SLICE ====================

const professionalTaxSlice = createSlice({
  name: 'professionalTax',
  initialState,
  reducers: {
    // ===== Form Data Actions =====
    setFormData: (
      state,
      action: PayloadAction<Partial<ProfessionalTaxFormData>>
    ) => {
      state.formData = { ...state.formData, ...action.payload };
    },

    setFormState: (state, action: PayloadAction<ProfessionalTaxFormData>) => {
      state.formData = action.payload;
    },

    // ===== Master Data Actions =====
    setStates: (
      state,
      action: PayloadAction<{ name: string; code: string }[]>
    ) => {
      state.states = action.payload;
    },

    setGenders: (
      state,
      action: PayloadAction<{ name: string; code: string }[]>
    ) => {
      state.genders = action.payload;
    },

    setModifyReasons: (state, action: PayloadAction<any[]>) => {
      state.modifyReasons = action.payload;
    },

    // ===== Row Dialog Actions (Unified) =====
    openRowDialog: (state, action: PayloadAction<'add' | 'edit'>) => {
      state.isRowDialogOpen = true;
      state.rowDialogMode = action.payload;
      if (action.payload === 'add') {
        state.rowInput = initialRowInput;
        state.rowErrors = {};
        state.editingRowSno = null;
      }
    },

    closeRowDialog: (state) => {
      state.isRowDialogOpen = false;
      state.rowDialogMode = 'add';
      state.rowInput = initialRowInput;
      state.rowErrors = {};
      state.editingRowSno = null;
    },

    setRowDialogMode: (state, action: PayloadAction<'add' | 'edit'>) => {
      state.rowDialogMode = action.payload;
    },

    setRowInput: (state, action: PayloadAction<Partial<RowInputState>>) => {
      state.rowInput = { ...state.rowInput, ...action.payload };
    },

    setRowErrors: (state, action: PayloadAction<RowErrors>) => {
      state.rowErrors = action.payload;
    },

    setEditingRowSno: (state, action: PayloadAction<number | null>) => {
      state.editingRowSno = action.payload;
    },

    prepareEditRow: (
      state,
      action: PayloadAction<{ sno: number; row: ProfessionalTaxRow }>
    ) => {
      state.editingRowSno = action.payload.sno;
      state.rowInput = {
        fromSalary: String(action.payload.row.fromSalary),
        toSalary: String(action.payload.row.toSalary),
        tax: String(action.payload.row.tax),
      };
      state.rowErrors = {};
    },

    addRow: (state, action: PayloadAction<ProfessionalTaxRow>) => {
      state.formData.grdProfessionalTax_MdlList.push(action.payload);
      state.rowInput = initialRowInput;
      state.rowErrors = {};
      state.isRowDialogOpen = false;
    },

    updateRow: (state, action: PayloadAction<ProfessionalTaxRow>) => {
      const index = state.formData.grdProfessionalTax_MdlList.findIndex(
        (r) => r.v_Sno === action.payload.v_Sno
      );
      if (index !== -1) {
        state.formData.grdProfessionalTax_MdlList[index] = action.payload;
      }
      state.rowInput = initialRowInput;
      state.rowErrors = {};
      state.editingRowSno = null;
      state.isRowDialogOpen = false;
    },

    deleteRow: (state, action: PayloadAction<number>) => {
      state.formData.grdProfessionalTax_MdlList = state.formData.grdProfessionalTax_MdlList
        .filter((row) => row.v_Sno !== action.payload)
        .map((row, index) => ({ ...row, v_Sno: index + 1 }));
    },

    updateRows: (state, action: PayloadAction<ProfessionalTaxRow[]>) => {
      state.formData.grdProfessionalTax_MdlList = action.payload;
    },

    // ===== Modify Modal Actions =====
    openModifyModal: (state) => {
      state.modifyModal = true;
    },

    closeModifyModal: (state) => {
      state.modifyModal = false;
    },

    setSelectedRow: (state, action: PayloadAction<string>) => {
      state.selectedRow = action.payload;
    },

    setModifyHistory: (state, action: PayloadAction<ModifyHistoryItem[]>) => {
      state.modifyHistory = action.payload;
    },

    // ===== UI State Actions =====
    setMode: (state, action: PayloadAction<'Browse' | 'Add' | 'Edit'>) => {
      state.mode = action.payload;
    },

    setIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setIsSaving: (state, action: PayloadAction<boolean>) => {
      state.isSaving = action.payload;
    },

    setIsSearchModalOpen: (state, action: PayloadAction<boolean>) => {
      state.isSearchModalOpen = action.payload;
    },

    setHasData: (state, action: PayloadAction<boolean>) => {
      state.hasData = action.payload;
    },

    setIsDisabled: (state, action: PayloadAction<boolean>) => {
      state.isDisabled = action.payload;
    },

    setHistoryLoading: (state, action: PayloadAction<boolean>) => {
      state.historyLoading = action.payload;
    },

    // ===== Reset Actions =====
    resetForm: (state) => {
      state.formData = initialFormData;
      state.mode = 'Browse';
      state.isDisabled = true;
      state.hasData = false;
      state.rowInput = initialRowInput;
      state.rowErrors = {};
      state.editingRowSno = null;
    },

    resetRowDialog: (state) => {
      state.isRowDialogOpen = false;
      state.rowDialogMode = 'add';
      state.rowInput = initialRowInput;
      state.rowErrors = {};
      state.editingRowSno = null;
    },

    resetAll: (state) => {
      return initialState;
    },

    // ===== Combined Actions =====
    setModeAndDisabled: (
      state,
      action: PayloadAction<{ mode: 'Browse' | 'Add' | 'Edit'; isDisabled: boolean }>
    ) => {
      state.mode = action.payload.mode;
      state.isDisabled = action.payload.isDisabled;
    },
  },
});

// ==================== EXPORTS ====================

export const {
  setFormData,
  setFormState,
  setStates,
  setGenders,
  setModifyReasons,
  openRowDialog,
  closeRowDialog,
  setRowDialogMode,
  setRowInput,
  setRowErrors,
  setEditingRowSno,
  prepareEditRow,
  addRow,
  updateRow,
  deleteRow,
  updateRows,
  openModifyModal,
  closeModifyModal,
  setSelectedRow,
  setModifyHistory,
  setMode,
  setIsLoading,
  setIsSaving,
  setIsSearchModalOpen,
  setHasData,
  setIsDisabled,
  setHistoryLoading,
  resetForm,
  resetRowDialog,
  resetAll,
  setModeAndDisabled,
} = professionalTaxSlice.actions;

export default professionalTaxSlice.reducer;