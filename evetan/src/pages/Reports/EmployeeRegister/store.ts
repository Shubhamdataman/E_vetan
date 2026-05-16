import { configureStore } from '@reduxjs/toolkit';
import employeeRegisterReducer from './employeeRegisterSlice';

export const employeeRegisterStore = configureStore({
  reducer: {
    employeeRegister: employeeRegisterReducer,
  },
});
export default employeeRegisterStore;


