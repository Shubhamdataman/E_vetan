import { configureStore } from '@reduxjs/toolkit';
import loanAdvanceReducer from '../store/slices/loanAdvanceSlice';
const loanAdvStore = configureStore({
  reducer: {
    loanAdvance: loanAdvanceReducer,
  },
});
export default loanAdvStore;
