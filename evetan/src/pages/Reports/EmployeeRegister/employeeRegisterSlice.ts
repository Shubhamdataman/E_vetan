// pages/SalaryRegister/employeeRegisterSlice.ts
import { createReportSlice } from '@dataman-erp/shared-ts';
import { employeeRegisterBaseConfig } from './employeeRegisterConfig';

export const {
  slice: employeeRegisterSlice,
  fullConfig: employeeRegisterConfig,
  actions: employeeRegisterActions,
  thunks: employeeRegisterThunks,
} = createReportSlice('employeeRegister', employeeRegisterBaseConfig);

export default employeeRegisterSlice.reducer;
