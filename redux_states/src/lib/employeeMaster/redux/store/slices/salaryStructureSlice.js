// salaryStructureSlice.js
import { createSlice } from '@reduxjs/toolkit';

const initialData = {
  // linkWithEmployee: {
  //   name: '',
  //   code: ''
  // },
  // employeeType: '',
  grossSalary: '',
  currentBasic: '',
  agp: '',
  basicDaMerger: '',
  basicDaMergerAmt: '',
  effectiveBasic: '',
  daPer: '',
  daAmt: '',
  daPerOn: '1',
  hraPer: '',
  hraAmt: '',
  hraPerOn: '1',
  perOnField: '',
  conveyanceAllowancePer: '',
  conveyanceAllowanceAmt: '',
  conveyanceAllowancePerOn: '1',
  medicalAllowancePer: '',
  medicalAllowancePerOn: '1',
  medicalAllowanceAmt: '',
  educationAllowancePer: '',
  educationAllowanceAmt: '',
  educationAllowancePerOn: '1',
  cityAllowancePer: '',
  cityAllowanceAmt: '',
  cityAllowancePerOn: '1',
  splAllowancePer: '',
  splAllowanceAmt: '',
  splAllowancePerOn: '1',
  dressAllowancePer: '',
  dressAllowanceAmt: '',
  dressAllowancePerOn: '1',
  helperAllowancePer: '',
  helperAllowanceAmt: '',
  helperAllowancePerOn: '1',
  otherAllowance1Per: '',
  otherAllowance1Amt: '',
  otherAllowance1PerOn: '1',
  otherAllowance2Per: '',
  otherAllowance2Amt: '',
  otherAllowance2PerOn: '1',
  otherAllowance3Per: '',
  otherAllowance3Amt: '',
  otherAllowance3PerOn: '1',
  otherAllowance4Per: '',
  otherAllowance4Amt: '',
  otherAllowance4PerOn: '1',
  otherAllowance5Per: '',
  otherAllowance5Amt: '',
  otherAllowance5PerOn: '1',
  pfBasic: '',
  tdsDeductionPm: '',
  otherDeduction1: '',
  otherDeduction2: '',
  vpfPer: '',

   validation: {
    errors: {},
    touched: {},
  },
};

const salaryStructureSlice = createSlice({
  name: 'salaryStructure',
  initialState: initialData,
  reducers: {
    updateSalaryStructure: (state, action) => {
      return { ...state, ...action.payload };
    },
    updateEmployeeLink: (state, action) => {
      state.linkWithEmployee = action.payload;
    },
    updateEmployeeType: (state, action) => {
      state.employeeType = action.payload;
    },
    resetSalaryStructureData: () => initialData,
    calculateGrossSalary: (state) => {
      const calculateAllowance = (percentage, applicableOn) => {
        if (!percentage || percentage === '') return 0;
        const base =
          applicableOn === 'effectiveBasic'
            ? parseFloat(state.effectiveBasic) || 0
            : parseFloat(state.currentBasic) || 0;
        return (base * parseFloat(percentage)) / 100;
      };

      // Calculate all allowances
      const allowances = [
        calculateAllowance(state.daPer, 'currentBasic'),
        calculateAllowance(state.hraPer, state.hraPerOn),
        calculateAllowance(
          state.conveyanceAllowancePer,
          state.conveyanceAllowancePerOn
        ),
        calculateAllowance(
          state.medicalAllowancePer,
          state.medicalAllowancePerOn
        ),
        calculateAllowance(
          state.educationAllowancePer,
          state.educationAllowancePerOn
        ),
        calculateAllowance(state.cityAllowancePer, state.cityAllowancePerOn),
        calculateAllowance(state.splAllowancePer, state.splAllowancePerOn),
        calculateAllowance(state.dressAllowancePer, state.dressAllowancePerOn),
        calculateAllowance(
          state.helperAllowancePer,
          state.helperAllowancePerOn
        ),
        calculateAllowance(
          state.otherAllowance1Per,
          state.otherAllowance1PerOn
        ),
        calculateAllowance(
          state.otherAllowance2Per,
          state.otherAllowance2PerOn
        ),
        calculateAllowance(
          state.otherAllowance3Per,
          state.otherAllowance3PerOn
        ),
        calculateAllowance(
          state.otherAllowance4Per,
          state.otherAllowance4PerOn
        ),
        calculateAllowance(
          state.otherAllowance5Per,
          state.otherAllowance5PerOn
        ),
        parseFloat(state.daAmt) || 0,
        parseFloat(state.hraAmt) || 0,
        parseFloat(state.conveyanceAllowanceAmt) || 0,
        parseFloat(state.medicalAllowanceAmt) || 0,
        parseFloat(state.educationAllowanceAmt) || 0,
        parseFloat(state.cityAllowanceAmt) || 0,
        parseFloat(state.splAllowanceAmt) || 0,
        parseFloat(state.dressAllowanceAmt) || 0,
        parseFloat(state.helperAllowanceAmt) || 0,
        parseFloat(state.otherAllowance1Amt) || 0,
        parseFloat(state.otherAllowance2Amt) || 0,
        parseFloat(state.otherAllowance3Amt) || 0,
        parseFloat(state.otherAllowance4Amt) || 0,
        parseFloat(state.otherAllowance5Amt) || 0,
      ];

      const totalAllowances = allowances.reduce((sum, amt) => sum + amt, 0);
      const basic = parseFloat(state.effectiveBasic) || 0;
      state.grossSalary = (basic + totalAllowances).toFixed(2);
    },

    // Add validation reducers
    setValidationError: (state, action) => {
      const { field, error } = action.payload;
      if (!state.validation) state.validation = { errors: {}, touched: {} };
      state.validation.errors[field] = error;
    },
    
    clearValidationError: (state, action) => {
      const { field } = action.payload;
      if (state.validation?.errors) {
        delete state.validation.errors[field];
      }
    },
    
    setFieldTouched: (state, action) => {
      const { field } = action.payload;
      if (!state.validation) state.validation = { errors: {}, touched: {} };
      state.validation.touched[field] = true;
    },
    
    clearAllValidation: (state) => {
      if (state.validation) {
        state.validation.errors = {};
        state.validation.touched = {};
      }
    },
  },
});

export const {
  updateSalaryStructure,
  updateEmployeeLink,
  updateEmployeeType,
  resetSalaryStructureData,
  calculateGrossSalary,
  // Export validation actions
  setValidationError,
  clearValidationError,
  setFieldTouched,
  clearAllValidation,
} = salaryStructureSlice.actions;

export default salaryStructureSlice.reducer;
