// salaryProcessSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  Department,
  Employee,
  SalaryHeader,
  SalaryListItem,
  ModifyReasonMdlDTO,
  SalaryProcessFormData,
  SalaryProcessState,
} from '../types/index';
import { convertUnixToDateTime } from '@dataman-erp/shared-ts';
import dayjs from 'dayjs';

// ─────────────────────────────────────────────────────────────────────────────
// Initial State
// ─────────────────────────────────────────────────────────────────────────────

export const initialFormData: SalaryProcessFormData = {
  // SalaryHeader fields
  docid: null,
  v_type: null,
  v_no: null,
  recidprefix: null,
  recid: null,
  v_date: '',
  departmentcode: '',
  fromdate: '',
  todate: '',
  remark: '',
  u_name: null,
  preparedby: null,
  site_code: '1',
  approvedby: null,
  wtacode: null,
  u_entdt: null,
  prepareddt: null,
  approvaldatetime: null,
  transferdt: null,
  u_entdt_latestline: null,
  v_prefix: null,
  preparedbyip: null,
  salaryList: [],
  modifyReasonMdlDTO: null,
  preparedInfo: null,
  modifiedInfo: null,
  // UI-only
  departmentName: '',
  vdate: dayjs().format('YYYY-MM-DD'),
};

const initialState: SalaryProcessState = {
  formData: initialFormData,
  selectedEmployee: null,
  selectedDepartment: null,
  departments: [],
  employees: [],
  
  isLoading: false,
  error: null,
};

// ─────────────────────────────────────────────────────────────────────────────
// Slice
// ─────────────────────────────────────────────────────────────────────────────

const salaryProcessSlice = createSlice({
  name: 'salaryProcess',
  initialState,
  reducers: {
    // ── Form header updates ────────────────────────────────────────────────

    /** Merge a partial SalaryProcessFormData into formData */
    updateFormData(
      state,
      action: PayloadAction<Partial<SalaryProcessFormData>>
    ) {
      state.formData = { ...state.formData, ...action.payload };
    },

    /**
     * Hydrate entire formData from a SalaryHeader API response
     * (used after createSalaryForEmployee / createSalaryForAll / moveRec)
     */
    setFormDataFromApiResponse(
      state,
      action: PayloadAction<{
        header: SalaryHeader;
        departmentName?: string;
      }>
    ) {
      const { header, departmentName = '' } = action.payload;
      // console.log("setFormDataFromApiResponse",header, "~~~departmentName", departmentName );
      
      state.formData = {
        ...header,
        departmentName,
        // Keep date aliases in sync with actual API date fields
        // vdate: convertUnixToDateTime(Number(header.v_date))?.[0] ?? '',
        // fromdate: convertUnixToDateTime(Number(header.fromdate))?.[0] ?? '',
        // todate: convertUnixToDateTime(Number(header.todate))?.[0] ?? '',
      };
    },

    /** Reset formData back to initial (e.g. on Cancel / after Save) */
    resetFormData(state) {
      state.formData = initialFormData;
    },

    // ── Salary List ────────────────────────────────────────────────────────

    /** Replace the entire salaryList in formData */
    setSalaryList(state, action: PayloadAction<SalaryListItem[]>) {
      state.formData.salaryList = action.payload;
    },

    /**
     * Update one employee's salary item in salaryList.
     * Matches by employeecode.
     */
    updateSalaryListItem(
      state,
      action: PayloadAction<{
        employeecode: string;
        updates: Partial<SalaryListItem>;
      }>
    ) {
      const { employeecode, updates } = action.payload;
      state.formData.salaryList = state.formData.salaryList.map((item) =>
        item.employeecode === employeecode ? { ...item, ...updates } : item
      );
    },

    // ── Dropdowns ─────────────────────────────────────────────────────────

    setDepartments(state, action: PayloadAction<Department[]>) {
      state.departments = action.payload;
    },

    setEmployees(state, action: PayloadAction<Employee[]>) {
      state.employees = action.payload;
    },

    setSelectedDepartment(state, action: PayloadAction<Department | null>) {
      state.selectedDepartment = action.payload;
      state.formData.departmentcode = action.payload?.subcode ?? '';
      state.formData.departmentName = action.payload?.departmentName ?? '';
      if (!action.payload) {
        state.employees = [];
        state.selectedEmployee = null;
      }
    },

    setSelectedEmployee(state, action: PayloadAction<Employee | null>) {
      state.selectedEmployee = action.payload;
    },

    // ── ModifyReason ──────────────────────────────────────────────────────

    setModifyReasonMdlDTO(
      state,
      action: PayloadAction<ModifyReasonMdlDTO | null>
    ) {
      state.formData.modifyReasonMdlDTO = action.payload;
    },

    // ── Loading / Error ───────────────────────────────────────────────────

    setLoading(state, action: PayloadAction<boolean>) {
      state.isLoading = action.payload;
    },

    setError(state, action: PayloadAction<string | null>) {
      state.error = action.payload;
    },
  },
});

export const {
  updateFormData,
  setFormDataFromApiResponse,
  resetFormData,
  setSalaryList,
  updateSalaryListItem,
  setDepartments,
  setEmployees,
  setSelectedDepartment,
  setSelectedEmployee,
  setModifyReasonMdlDTO,
  setLoading,
  setError,
} = salaryProcessSlice.actions;

export default salaryProcessSlice.reducer;
