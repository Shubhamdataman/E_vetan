// ─────────────────────────────────────────────────────────────────────────────
// Selectors
// ─────────────────────────────────────────────────────────────────────────────

import { SalaryProcessState } from "../types";

export const selectFormData = (state: { salaryProcess: SalaryProcessState }) =>
  state.salaryProcess.formData;

export const selectSalaryList = (state: { salaryProcess: SalaryProcessState }) =>
  state.salaryProcess.formData.salaryList;

export const selectHasData = (state: { salaryProcess: SalaryProcessState }) =>
  !!state.salaryProcess.formData.docid;

export const selectDepartments = (state: { salaryProcess: SalaryProcessState }) =>
  state.salaryProcess.departments;

export const selectEmployees = (state: { salaryProcess: SalaryProcessState }) =>
  state.salaryProcess.employees;

export const selectSelectedDepartment = (state: {
  salaryProcess: SalaryProcessState;
}) => state.salaryProcess.selectedDepartment;

export const selectSelectedEmployee = (state: {
  salaryProcess: SalaryProcessState;
}) => state.salaryProcess.selectedEmployee;

export const selectIsLoading = (state: { salaryProcess: SalaryProcessState }) =>
  state.salaryProcess.isLoading;

export const selectError = (state: { salaryProcess: SalaryProcessState }) =>
  state.salaryProcess.error;