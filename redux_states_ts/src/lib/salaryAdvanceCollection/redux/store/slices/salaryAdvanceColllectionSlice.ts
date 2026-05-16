// salaryAdvanceCollectionSlice.ts
import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  EmployeeDetail,
  SalaryAdvanceCollectionFormData,
  SalaryAdvanceCollectionState,
} from '../types';

// Initial State
const initialState: SalaryAdvanceCollectionState = {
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
    remark: '',
    amount: '',
    bankName: '',
    paymentModeCode: '',
    paymentModeName: '',
    chqNo: '',
    chqDate: '',
    clgDate: null,
    clgRemark: null,
    uName: null,
    preparedBy: null,
    preparedDt: null,
    siteCode: null,
    approvedBy: null,
    approvalDateTime: null,
    wtaCode: null,
    transferDt: null,
    u_EntDt_LatestLine: null,
    preparedByIP: null,
    preparedInfo: null,
    modifiedInfo: null,
    modifyReasonMdlDTO: null,
  },
  selectedEmployee: null,
  employeeSearchResults: [],
  isLoading: false,
  error: null,
  totalEmployees: 0,
};

// Slice
const salaryAdvanceCollectionSlice = createSlice({
  name: 'salaryAdvanceCollection',
  initialState,
  reducers: {
    // Form Data Actions
    setSalaryAdvanceCollectionFormData: (
      state,
      action: PayloadAction<Partial<SalaryAdvanceCollectionFormData>>
    ) => {
      state.formData = { ...state.formData, ...action.payload };
    },

    // Employee Actions
    setSalaryAdvanceCollectionSelectedEmployee: (
      state,
      action: PayloadAction<EmployeeDetail | null>
    ) => {
      state.selectedEmployee = action.payload;
      if (action.payload) {
        state.formData.employeeCode = action.payload.employeeCode;
        state.formData.departmentCode = action.payload.departmentCode;
      }
    },

    setSalaryAdvCollectionEmployeeSearchResults: (
      state,
      action: PayloadAction<EmployeeDetail[]>
    ) => {
      state.employeeSearchResults = action.payload;
    },

    // UI Actions
    setSalaryAdvCollectionIsLoading: (state, action: PayloadAction<boolean>) => {
      state.isLoading = action.payload;
    },

    setSalaryAdvCollectionError: (state, action: PayloadAction<string | null>) => {
      state.error = action.payload;
    },

    setSalaryAdvCollectionTotalEmployees: (state, action: PayloadAction<number>) => {
      state.totalEmployees = action.payload;
    },

    // Reset Actions
    resetSalaryAdvCollectionForm: (state) => {
      state.formData = initialState.formData;
      state.selectedEmployee = null;
      state.employeeSearchResults = [];
      state.error = null;
    },
  },
});

// Export actions
export const {
  setSalaryAdvanceCollectionFormData,
  setSalaryAdvanceCollectionSelectedEmployee,
  setSalaryAdvCollectionEmployeeSearchResults,
  setSalaryAdvCollectionIsLoading,
  setSalaryAdvCollectionError,
  setSalaryAdvCollectionTotalEmployees,
  resetSalaryAdvCollectionForm,
} = salaryAdvanceCollectionSlice.actions;

// Export reducer
export default salaryAdvanceCollectionSlice.reducer;