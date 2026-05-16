import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  employee: {
    employeeName: '',
    employeeCode: '',
  },
  employeeType: {
    name: '',
    code: '',
  },
  designation: {
    name: '',
    code: '',
  },
  department: {
    name: '',
    code: '',
  },
  loanType: {
    name: '',
    code: '',
  },
  loanAmount: '',
  installmentAmt: '',
  noOfInstallments: '',
  paymentDate: '',
  dueDate: '',
  remarks: '',
  installmentDetails: [],
  masterData: {
    employees: [],
    loanTypes: [],
  },
};

const loanAdvanceSlice = createSlice({
  name: 'loanAdvance',
  initialState,
  reducers: {
    // Update entire employee data
    setLoanAdvanceData: (state, action) => {
      return { ...state, ...action.payload };
    },

    // Universal update for any field or nested field
    updateLoanAdvanceData: (state, action) => {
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

    // Reset to initial state
    resetLoanAdvanceData: () => initialState,

    // Clear all fields
    clearLoanAdvanceData: (state) => {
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

    // NEW: Master data reducers
    setMasterData: (state, action) => {
      state.masterData = { ...state.masterData, ...action.payload };
    },

    updateMasterData: (state, action) => {
      const { key, data } = action.payload;
      // eslint-disable-next-line no-prototype-builtins
      if (state.masterData.hasOwnProperty(key)) {
        state.masterData[key] = data;
      }
    },

    clearMasterData: (state) => {
      state.masterData = initialState.masterData;
    },

    // NEW: API state reducers
    setLoading: (state, action) => {
      state.apiState.loading = action.payload;
    },

    setError: (state, action) => {
      state.apiState.error = action.payload;
    },

    clearError: (state) => {
      state.apiState.error = null;
    },

    setLastFetched: (state) => {
      state.apiState.lastFetched = new Date().toISOString();
    },
  },
});

export const {
  setLoanAdvanceData,
  updateLoanAdvanceData,
  resetLoanAdvanceData,
  clearLoanAdvanceData,
  setMasterData,
  updateMasterData,
  clearMasterData,
  setLoading,
  setError,
  clearError,
  setLastFetched,
} = loanAdvanceSlice.actions;

export default loanAdvanceSlice.reducer;
