export { default as bankDetailReducer } from './lib/bankDetail/redux/store/slices/bankDetailSlice';
// Export bank detail actions
export {
  updateBankData,
  resetBankData,
  clearBankData,
  setBankData,
  updateAttachment,
  updateModifyReason,
  updateQrImage,
  clearQrImage,
} from './lib/bankDetail/redux/store/slices/bankDetailSlice';

export { default as bankStore } from './lib/bankDetail/redux/store/index';

export type { RootState } from './lib/bankDetail/redux/store/index';

export {
  setFormData,
  setSelectedEmployee,
  setLoanTypes,
  setMode,
  setIsLoading,
  setError,
  resetForm,
  updateInstallments,
  setEmployeeSearchResults,
  setTotalEmployees,
} from './lib/loanAdvance/redux/store/slices/loanAdvanceSlice';

export type {
  EmployeeDetail,
  LoanType,
  LoanAdvanceFormData,
  LoanInstallmentDto,
} from './lib/loanAdvance/redux/store/types';

export { default as loanAdvanceStore } from './lib/loanAdvance/redux/store/index';

export type {
  RootState as LoanAdvanceRootState,
  AppDispatch,
} from './lib/loanAdvance/redux/store/index';

export {
  setSalaryAdvanceCollectionFormData,
  setSalaryAdvanceCollectionSelectedEmployee,
  setSalaryAdvCollectionEmployeeSearchResults,
  setSalaryAdvCollectionIsLoading,
  setSalaryAdvCollectionError,
  setSalaryAdvCollectionTotalEmployees,
  resetSalaryAdvCollectionForm,
} from './lib/salaryAdvanceCollection/redux/store/slices/salaryAdvanceColllectionSlice';

export type {
  SalaryAdvanceCollectionState,
  SalaryAdvanceCollectionFormData,
} from './lib/salaryAdvanceCollection/redux/store/types';

export {
  default as salaryAdvanceCollectionStore,
  default as SalaryAdvanceCollectionRootState,
} from './lib/salaryAdvanceCollection/redux/store/index';

export {
  setFormData as setProfessionalTaxFormData,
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
  setMode as setProfessionalTaxMode,
  setIsLoading as setProfessionalTaxIsLoading,
  setIsSaving,
  setIsSearchModalOpen,
  setHasData,
  setIsDisabled,
  setHistoryLoading,
  resetForm as resetProfessionalTaxForm,
  resetRowDialog,
  resetAll,
  setModeAndDisabled,
} from './lib/professionalTaxParameter/redux/store/slices/professionalTaxParameterSlice';

export type {
  ProfessionalTaxRow,
  ProfessionalTaxFormData,
  RowInputState,
  RowErrors,
  ModifyHistoryItem,
  ProfessionalTaxState,
} from './lib/professionalTaxParameter/redux/store/types';

export { default as professionalTaxParameterStore } from './lib/professionalTaxParameter/redux/store/index';

export type {
  RootState as ProfessionalTaxParameterRootState,
  AppDispatch as ProfessionalTaxParameterAppDispatch,
} from './lib/professionalTaxParameter/redux/store/index';

export { default as salaryProcessStore } from './lib/salaryprocess/redux/store/index';

export {
  updateFormData,
  setFormDataFromApiResponse,
  resetFormData,
  setSalaryList,
  updateSalaryListItem,
  setDepartments,
  setEmployees,
  setSelectedDepartment,
  setSelectedEmployee as salaryProcessSetSelectedEmployee,
  setModifyReasonMdlDTO,
  setLoading,
  setError as salaryProcessSetError,
} from './lib/salaryprocess/redux/store/slices/salaryprocessSlice';

export {
  selectFormData,
  selectSalaryList,
  selectHasData,
  selectDepartments,
  selectEmployees,
  selectSelectedDepartment,
  selectSelectedEmployee,
  selectIsLoading,
  selectError,
} from './lib/salaryprocess/redux/store/selectors/index';

// export type {

// } from './lib/salaryprocess/redux/store/types'

export type {
  RootState as SalaryProcessRootState,
  AppDispatch as SalaryProcessAppDispatch,
} from './lib/salaryprocess/redux/store/index';


