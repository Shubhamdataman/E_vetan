import { configureStore } from '@reduxjs/toolkit';
import leaveApprovalReducer from './leaveApprovalSlice';

export const leaveApprovalStore = configureStore({
  reducer: {
    leaveApproval: leaveApprovalReducer,
  },
});
export default leaveApprovalStore;


