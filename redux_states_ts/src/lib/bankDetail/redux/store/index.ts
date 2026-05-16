import { configureStore } from '@reduxjs/toolkit';
import bankDetailReducer from './slices/bankDetailSlice';

export const bankStore = configureStore({
  reducer: {
    bankDetail: bankDetailReducer,
  },
});

// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof bankStore.getState>;
export type AppDispatch = typeof bankStore.dispatch;

export default bankStore;
