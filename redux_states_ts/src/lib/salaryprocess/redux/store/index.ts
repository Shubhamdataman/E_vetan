import { configureStore } from '@reduxjs/toolkit';
import salaryProcessReducer from './slices/salaryprocessSlice';

export const salaryProcessStore = configureStore({
  reducer: {
    salaryProcess: salaryProcessReducer,
  },
});
export type RootState = ReturnType<typeof salaryProcessStore.getState>;
export type AppDispatch = typeof salaryProcessStore.dispatch;
export default salaryProcessStore;


