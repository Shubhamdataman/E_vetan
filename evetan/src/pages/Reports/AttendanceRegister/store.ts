import { configureStore } from '@reduxjs/toolkit';
import attendanceRegisterReducer from './attendanceReportSlice';

export const attendanceRegisterStore = configureStore({
  reducer: {
    attendanceRegister: attendanceRegisterReducer,
  },
});
export default attendanceRegisterStore;


