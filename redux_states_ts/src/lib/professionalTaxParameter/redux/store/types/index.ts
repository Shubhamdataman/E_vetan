// ==================== TYPES ====================

export interface ProfessionalTaxRow {
  v_Sno: number;
  fromSalary: number;
  toSalary: number;
  tax: number;
}

export interface ProfessionalTaxFormData {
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

export interface RowInputState {
  fromSalary: string;
  toSalary: string;
  tax: string;
}

export interface RowErrors {
  fromSalary?: string;
  toSalary?: string;
  tax?: string;
}

export interface ModifyHistoryItem {
  id: string;
  reason: string;
  remark: string;
  mode: string;
  dateTime: string;
  userName: string;
  accountUnit: string;
}

export interface ProfessionalTaxState {
  // Form Data
  formData: ProfessionalTaxFormData;

  // Master Data
  states: { name: string; code: string }[];
  genders: { name: string; code: string }[];
  modifyReasons: any[];

  // Row Dialog State
  isRowDialogOpen: boolean;
  rowDialogMode: 'add' | 'edit'; // Single dialog for both
  rowInput: RowInputState;
  rowErrors: RowErrors;
  editingRowSno: number | null;

  // Modify Modal State
  modifyModal: boolean;
  selectedRow: string;
  modifyHistory: ModifyHistoryItem[];

  // UI State
  mode: 'Browse' | 'Add' | 'Edit';
  isLoading: boolean;
  isSaving: boolean;
  isSearchModalOpen: boolean;
  hasData: boolean;
  isDisabled: boolean;
  historyLoading: boolean;
}