import { createSlice } from '@reduxjs/toolkit';

const initialState = {
  sgslSiteCode: '',
  subCode: '',
  salutation: {
    name: '',
    code: '',
  },
  name: '',
  displayName: '',
  loginUserName: '',
  gender: {
    name: '',
    code: '',
  },
  manualCode: '',
  maritalStatus: {
    name: '',
    code: '',
  },
  spouse: '',
  religion: {
    name: '',
    code: '',
  },
  employeeType: {
    name: '',
    code: '',
  },
  jobType: {
    name: '',
    code: '',
  },
  shift: {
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
  fatherName: '',
  address: '',
  address2: '',
  city: {
    cityname: '',
    citycode: '',
  },
  country: {
    name: '',
    code: '',
  },
  pinCode: '',
  tempAddress: '',
  tempAddress2: '',
  tempCity: {
    cityname: '',
    citycode: '',
  },
  tempCountry: {
    name: '',
    code: '',
  },
  tempPincode: '',
  phoneNo: '',
  mobileNo: '',
  email: '',
  dateOfBirth: '',
  anniversaryDt: '',
  joiningDt: '',
  resignationDt: '',
  bloodGroup: {
    name: '',
    code: '',
  },
  pan: '',
  aadhaarNo: '',
  biometricCode: '',
  bankAcNo: '',
  pfAcNo: '',
  licenseNo: '',
  licenseExpiryDt: '',
  passportNo: '',
  passportIssueDt: '',
  passportExpiryDt: '',
  passportIssuePlace: '',
  qualification: '',
  isApplyTDS: '',
  isOutTimeRequired: '1',
  remark: '',
  isActive: '1',
  isDailyWages: '0',
  perDaySalary: '',
  imageData: {},
  attachmentDTO: {},

  employeeImage: {
    fileName: '', // Store file name
    fileSize: 0, // Store file size
    fileType: '', // Store file type
    previewUrl: '', // Store preview URL
    lastModified: 0, // Store timestamp
  },
  isImagePresent: false,

  modifyReasonMdlDTO: {
    keyCode: '',
    keyValue: '',
    mode: '',
    remark: '',
    lstCancelReason: null,
  },
  // NEW: Master data for dropdowns and autocomplete
  masterData: {
    gender: [],
    ruleCode: [],
    initials: [],
    maritalStatus: [],
    religion: [],
    zone: [],
    bloodGroup: [],
    shift: [],
    weekDays: [],
    employeeLeftType: [],
    filterNature: [],
    designation: [],
    employeeType: [],
    jobType: [],
    department: [],
    city: [],
    country: [],
    leaveNature: [],
    manageAttachment: [],
    bankAccountDetails: [],
    allowancesCaption: [],
    hrEpfBasic: '',
  },

  // Add validation state
  validation: {
    errors: {},
    touched: {},
  },

  // NEW: API state management
  apiState: {
    loading: false,
    error: null,
    lastFetched: null,
  },

  sno: '1',

  mode: 'Browse',
};

const employeeMasterSlice = createSlice({
  name: 'employeeMaster',
  initialState,
  reducers: {
    // Update entire employee data
    setEmployeeData: (state, action) => {
      // console.log( 'setEmployeeData state~~~~ ',  state,'  ~~~~action~~ ',action );
      return { ...state, ...action.payload };
    },

    // Universal update for any field or nested field
    updateEmployeeData: (state, action) => {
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

    // updateEmployeeImage: (state, action) => {
    //   const { file, previewUrl } = action.payload;
    //   state.employeeImage = {
    //     file: file,
    //     previewUrl: previewUrl || state.employeeImage.previewUrl,
    //   };
    // },

    updateEmployeeImage: (state, action) => {
      const { fileName, fileSize, fileType, previewUrl, lastModified } =
        action.payload;
      state.employeeImage = {
        fileName: fileName || '',
        fileSize: fileSize || 0,
        fileType: fileType || '',
        previewUrl: previewUrl || '',
        lastModified: lastModified || 0,
      };
      state.isImagePresent = !!previewUrl;
    },

    clearEmployeeImage: (state) => {
      state.employeeImage = {
        file: null,
        previewUrl: '',
      };
    },

    // Reset to initial state
    resetEmployeeData: () => initialState,

    // Clear all fields
    clearEmployeeData: (state) => {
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
    // Validation reducers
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

    setEmpMode: (state, action) => {
      // console.log("setEmpMode~~~", state, "!!action  ", action);
      state.mode = action.payload;
    },
  },
});

export const {
  setEmployeeData,
  updateEmployeeData,
  updateNestedProperty,
  resetEmployeeData,
  clearEmployeeData,
  setMasterData,
  updateMasterData,
  clearMasterData,
  setLoading,
  setError,
  clearError,
  setLastFetched,
  updateEmployeeImage,
  clearEmployeeImage,
  setValidationError,
  clearValidationError,
  setFieldTouched,
  clearAllValidation,
  setEmpMode,
} = employeeMasterSlice.actions;

export default employeeMasterSlice.reducer;
