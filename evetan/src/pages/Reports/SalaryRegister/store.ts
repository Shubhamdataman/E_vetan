import { configureStore } from '@reduxjs/toolkit';
import salaryRegisterReducer from './salaryRegisterSlice';

export const salaryRegisterStore = configureStore({
  reducer: {
    salaryRegister: salaryRegisterReducer,
  },
});
export default salaryRegisterStore;


