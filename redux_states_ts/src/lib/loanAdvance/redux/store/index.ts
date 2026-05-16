import { configureStore } from '@reduxjs/toolkit';
import loanAdvanceReducer from './slices/loanAdvanceSlice';

export const loanAdvanceStore = configureStore({
  reducer: {
    loanAdvance: loanAdvanceReducer,
  },
});
export type RootState = ReturnType<typeof loanAdvanceStore.getState>;
export type AppDispatch = typeof loanAdvanceStore.dispatch;
export default loanAdvanceStore;
