import { configureStore } from '@reduxjs/toolkit';
import loanAdvanceReceiveReducer from '../store/slices/loanAdvanceReceiveSlice';
const loanAdvReceiveStore = configureStore({
  reducer: {
    loanAdvanceReceive: loanAdvanceReceiveReducer,
  },
});
export default loanAdvReceiveStore;