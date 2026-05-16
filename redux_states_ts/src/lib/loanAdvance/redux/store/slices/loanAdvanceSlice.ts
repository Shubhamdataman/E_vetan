import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  EmployeeDetail,
  LoanAdvanceFormData,
  LoanAdvanceState,
  LoanInstallmentDto,
  LoanType,
  ModifyReason,
} from '../types';

// ---------- Initial State ----------
const initialState: LoanAdvanceState = {
  formData: {
    docId: null,
    vType: null,
    vno: null,
    recIdPrefix: null,
    recId: null,
    vPrefix: null,
    vDate: '',
    employeeCode: '',
    departmentCode: '',
    departmentName: '',
    remark: '',
    totalInstallments: '',
    dueDate: '',
    installmentAmt: '',
    isOpening: '1',
    uEntDt: null,
    uName: null,
    preparedBy: null,
    preparedDt: null,
    site_Code: null,
    approvedBy: null,
    approvalDateTime: null,
    wtaCode: null,
    transferDt: null,
    u_EntDt_LatestLine: '',
    preparedByIP: null,
    loanInstallmentDtoList: [],
    modifyReasonMdlDTO: null,
  },

  selectedEmployee: null,
  loanTypes: [],
  modifyReasons: [],
  employeeSearchResults: [],
  mode: 'Browse',
  isLoading: false,
  error: null,
  totalEmployees: 0,
};

// ---------- Slice ----------
const loanAdvanceSlice = createSlice({
  name: 'loanAdvance',
  initialState,
  reducers: {
    // Update Form Data
    setFormData: (
      state,
      action: PayloadAction<Partial<LoanAdvanceFormData>>
    ) => {
      state.formData = { ...state.formData, ...action.payload };
    },

    // Employee Actions
    setSelectedEmployee: (
      state,
      action: PayloadAction<EmployeeDetail | null>
    ) => {
      state.selectedEmployee = action.payload;
      // console.log("acccc", action.payload);
      if (action.payload) {
        state.formData.employeeCode = action.payload.employeeCode;
        state.formData.departmentCode = action.payload.departmentCode;
        state.formData.departmentName = action.payload.departmentName;
      }
      
    },

    setEmployeeSearchResults: (
      state,
      action: PayloadAction<EmployeeDetail[]>
    ) => {
      state.employeeSearchResults = action.payload;
    },

    // Master Data Actions
    setLoanTypes: (state, action: PayloadAction<LoanType[]>) => {
      state.loanTypes = action.payload;
    },

    setModifyReasons: (state, action: PayloadAction<ModifyReason[]>) => {
      state.modifyReasons = action.payload;
    },

    // UI Actions
    setMode: (state, action: PayloadAction<'Browse' | 'Add' | 'Edit'>) => {
      state.mode = action.payload;
    },

    setIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    setTotalEmployees: (state, action: PayloadAction<number>) => {
      state.totalEmployees = action.payload;
    },

    // Reset Actions
    resetForm: (state) => {
      state.formData = initialState.formData;
      state.selectedEmployee = null;
      state.employeeSearchResults = [];
      state.mode = 'Browse';
      state.error = null;
    },

    // Installment Actions
    updateInstallments: (
      state,
      action: PayloadAction<LoanInstallmentDto[]>
    ) => {
      state.formData.loanInstallmentDtoList = action.payload;
    },
  },
});

// Export actions
export const {
  setFormData,
  setSelectedEmployee,
  setEmployeeSearchResults,
  setLoanTypes,
  setModifyReasons,
  setMode,
  setIsLoading,
  setError,
  setTotalEmployees,
  resetForm,
  updateInstallments,
} = loanAdvanceSlice.actions;

// Export reducer
export default loanAdvanceSlice.reducer;
