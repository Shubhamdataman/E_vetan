// pages/SalaryRegister/salaryRegisterSlice.ts

import { createReportSlice } from '@dataman-erp/shared-ts';
import { salaryRegisterBaseConfig } from './salaryRegisterConfig';

export const {
  slice:     salaryRegisterSlice,
  fullConfig: salaryRegisterConfig,
  actions:   salaryRegisterActions,
  thunks:    salaryRegisterThunks,
} = createReportSlice('salaryRegister', salaryRegisterBaseConfig);

export default salaryRegisterSlice.reducer;