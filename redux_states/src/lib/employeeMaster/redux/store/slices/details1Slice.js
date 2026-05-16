import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  isOtApplicable: '',
  isprofessionalTax: '0',
  isGratuity: '1',
  isWeekRest: '0',
  offDay: { name: '', code: '' },
  isBonus: '0',
  isEsiApplicable: '0',
  isPfApplicable: '0',
  pfApplicableAmt: '',
  isApplyPfLimit: '0',
  isApplyPension: '0',
  isFixPfBasic: '0',
  salaryPaymentMode: { name: '', code: '' },
  leftOn: '',
  reason: { name: '', code: '' },
  validation: {
    errors: {},
    touched: {},
  },
};

const details1Slice = createSlice({
  name: 'details1',
  initialState,
  reducers: {
    // Update entire employee data
    setDetails1Data: (state, action) => {
      return { ...state, ...action.payload };
    },

    // Universal update for any field or nested field
    updateDetails1Data: (state, action) => {
      const updates = action.payload;

      Object.keys(updates).forEach((key) => {
        const value = updates[key];

        // Check if the key exists in state
        // eslint-disable-next-line no-prototype-builtins
        if (state.hasOwnProperty(key)) {
          // Handle nested objects (like religion, department, etc.)
          if (
            typeof state[key] === 'object' &&
            state[key] !== null &&
            typeof value === 'object'
          ) {
            state[key] = { ...state[key], ...value };
          } else {
            // Handle primitive values and direct replacements
            state[key] = value;
          }
        }
      });
    },

    // Update individual nested property using dot notation
    updateNestedProperty: (state, action) => {
      const { path, value } = action.payload;
      const keys = path.split('.');
      let current = state;

      // Navigate to the nested property
      for (let i = 0; i < keys.length - 1; i++) {
        if (!current[keys[i]]) {
          current[keys[i]] = {};
        }
        current = current[keys[i]];
      }

      // Set the final property value
      current[keys[keys.length - 1]] = value;
    },

    // Reset to initial state
    resetDetails1Data: () => initialState,

    // Clear all fields
    clearDetails1Data: (state) => {
      Object.keys(state).forEach((key) => {
        if (typeof state[key] === 'object' && state[key] !== null) {
          Object.keys(state[key]).forEach((subKey) => {
            state[key][subKey] = '';
          });
        } else {
          state[key] = '';
        }
      });
    },

    setValidationError: (state, action) => {
      const { field, error } = action.payload;
      state.validation.errors[field] = error;
    },

    clearValidationError: (state, action) => {
      const { field } = action.payload;
      delete state.validation.errors[field];
    },

    setFieldTouched: (state, action) => {
      const { field } = action.payload;
      state.validation.touched[field] = true;
    },

    clearAllValidation: (state) => {
      state.validation.errors = {};
      state.validation.touched = {};
    },
  },
});

export const {
  setDetails1Data,
  updateDetails1Data,
  updateNestedProperty,
  resetDetails1Data,
  clearDetails1Data,
  setValidationError,
  clearValidationError,
  setFieldTouched,
  clearAllValidation,
} = details1Slice.actions;

export default details1Slice.reducer;
