// rootState.ts (or in your existing root state file)
import { SalaryAdvanceCollectionState } from './types';
import salaryAdvanceCollectionReducer from './slices/salaryAdvanceColllectionSlice';
import { configureStore } from '@reduxjs/toolkit';
export const salaryAdvanceCollectionStore = configureStore({
  reducer: {
    salaryAdvanceCollection: salaryAdvanceCollectionReducer,
  },
});

export interface SalaryAdvanceCollectionRootState {
  salaryAdvanceCollection: SalaryAdvanceCollectionState;
}

export default salaryAdvanceCollectionStore;
