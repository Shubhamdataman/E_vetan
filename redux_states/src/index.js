// lib/redux_states/index.js

// Export the reducer
export { default as employeeMasterReducer } from './lib/employeeMaster/redux/store/slices/employeeMasterSlice';
// Export all actions

// Export employee master actions
export {
  setEmployeeData,
  updateEmployeeData,
  updateNestedProperty,
  resetEmployeeData,
  clearEmployeeData,
  setMasterData,
  updateMasterData,
  clearMasterData,
  setLoading,
  setError,
  clearError,
  setLastFetched,
  clearEmployeeImage,
  updateEmployeeImage,
  setValidationError,
  clearValidationError,
  setFieldTouched,
  clearAllValidation,
  setEmpMode
} from './lib/employeeMaster/redux/store/slices/employeeMasterSlice';

export { updateLeaveStructure, resetLeaveStructureData } from './lib/employeeMaster/redux/store/slices/leaveStructureSlice';

export {
  updateSalaryStructure,
  updateEmployeeLink,
  updateEmployeeType,
  resetSalaryStructureData,
  calculateGrossSalary,
  // Export validation actions
  setValidationError as salaryStructureSetValidationError,
  clearValidationError as salaryStructureClearValidationError,
  setFieldTouched as salaryStructureSetFieldTouched,
  clearAllValidation as salaryStructureClearAllValidation,
} from './lib/employeeMaster/redux/store/slices/salaryStructureSlice';

export {
  setDetails1Data,
  updateDetails1Data,
  updateNestedProperty as details1UpdateNestedProperty,
  resetDetails1Data,
  clearDetails1Data,
  setValidationError as details1SetValidationError,
  clearValidationError as details1ClearValidationError,
  setFieldTouched as details1SetFieldTouched,
  clearAllValidation as details1ClearAllValidation,
} from './lib/employeeMaster/redux/store/slices/details1Slice';

// Export loan Advance actions
export {
  setLoanAdvanceData,
  updateLoanAdvanceData,
  resetLoanAdvanceData,
  clearLoanAdvanceData,
  setMasterData as loanAdvanceSetMasterData,
  updateMasterData as loanAdvanceUpdateMasterData,
  clearMasterData as loanAdvanceClearMasterData,
  setLoading as loanAdvanceSetLoading,
  setError as loanAdvanceSetError,
  clearError as loanAdvanceClearError,
  setLastFetched as loanAdvanceSetLastFetched,
} from './lib/loanAdvance/redux/store/slices/loanAdvanceSlice';

// Export loan Advance Receive actions
export {
  setLoanAdvanceReceiveData,
  updateLoanAdvanceReceiveData,
  resetLoanAdvanceReceiveData,
  clearLoanAdvanceReceiveData,
  setMasterData as loanAdvanceReceiveSetMasterData,
  updateMasterData as loanAdvanceReceiveUpdateMasterData,
  clearMasterData as loanAdvanceReceiveClearMasterData,
  setLoading as loanAdvanceReceiveSetLoading,
  setError as loanAdvanceReceiveSetError,
  clearError as loanAdvanceReceiveClearError,
  setLastFetched as loanAdvanceReceiveSetLastFetched,
} from './lib/loanAdvanceReceive/redux/store/slices/loanAdvanceReceiveSlice';

// Export the store
export { default as empStore } from './lib/employeeMaster/redux/store/index';
export { default as loanAdvStore } from './lib/loanAdvance/redux/store/index';
export { default as loanAdvReceiveStore } from './lib/loanAdvanceReceive/redux/store/index';

// Or use wildcard export
// export * from './lib/employeeMaster/redux/store/slices/employeeMasterSlice';
