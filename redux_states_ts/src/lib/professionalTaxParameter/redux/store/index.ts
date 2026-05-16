import { configureStore } from '@reduxjs/toolkit';
import professionalTaxParameterReducer from './slices/professionalTaxParameterSlice';

export const professionalTaxParameterStore = configureStore({
  reducer: {
    professionalTaxParameter: professionalTaxParameterReducer,
  },
});
export type RootState = ReturnType<typeof professionalTaxParameterStore.getState>;
export type AppDispatch = typeof professionalTaxParameterStore.dispatch;
export default professionalTaxParameterStore;