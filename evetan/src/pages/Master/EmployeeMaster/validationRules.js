// validationRules.js
export const validationRules = {
  general: {
    name: { required: true, message: 'Name is required' },
    displayName: { required: true, message: 'Display Name is required' },
    gender: { required: true, message: 'Gender is required' },
    employeeType: { required: true, message: 'Employee Type is required' },
    jobType: { required: true, message: 'Job Type is required' },
    department: { required: true, message: 'Department is required' },
    address: { required: true, message: 'Permanent Address is required' },
    // city: { required: true, message: 'City is required' },
    country: { required: true, message: 'Country is required' },
    pinCode: { required: true, message: 'Pin Code is required' },
    tempAddress: { required: true, message: 'Temporary Address is required' },
    // tempCity: { required: true, message: 'Temporary City is required' },
    tempCountry: { required: true, message: 'Temporary Country is required' },
    tempPincode: { required: true, message: 'Temporary Pin Code is required' },
    mobileNo: { required: true, message: 'Mobile Number is required' },
    joiningDt: { required: true, message: 'Joining Date is required' },
    isActive: { required: true, message: 'Active Status is required' },
    isDailyWages: { required: true, message: 'Daily Wages Status is required' },
  },

  details1: {
    isprofessionalTax: {
      required: true,
      message: 'Professional Tax is required',
    },
    isGratuity: { required: true, message: 'Gratuity is required' },
    isWeekRest: { required: true, message: 'Week Rest is required' },
    // offDay: {
    //   required: function(data) {
    //     // Off Day is required only if Week Rest is enabled (code "1")
    //     return data.isWeekRest === "1" || data.isWeekRest === 1;
    //   },
    //   message: 'Off Day is required when Week Rest is enabled'
    // },
    isBonus: { required: true, message: 'Bonus is required' },
    isEsiApplicable: { required: true, message: 'ESI Applicable is required' },
    isApplyPfLimit: { required: true, message: 'Apply PF Limit is required' },
    isApplyPension: { required: true, message: 'Apply Pension is required' },
    isFixPfBasic: { required: true, message: 'Fix PF Basic is required' },
    // reason: {
    //   required: function(data) {
    //     // Reason is required only if Left On date is set
    //     return !!data.leftOn;
    //   },
    //   message: 'Resignation Reason is required when Left On date is set'
    // },
  },
  salaryStructure: {
      currentBasic: { 
      required: true, 
      message: 'Current Basic is required',
      validate: (value) => {
        if (!value) return false;
        const numValue = parseFloat(value);
        // console.log("salaryss", numValue);
        return !isNaN(numValue) && numValue >= 0;
      }
    },
    // Add other required fields as needed
    effectiveBasic: {
      required: false,
      message: 'Effective Basic should be calculated',
      validate: (value) => {
        if (!value) return true; // Not required
        const numValue = parseFloat(value);
        return !isNaN(numValue) && numValue >= 0;
      }
    },
    grossSalary: {
      required: false,
      message: 'Gross Salary should be positive',
      validate: (value) => {
        if (!value) return true; // Not required
        const numValue = parseFloat(value);
        return !isNaN(numValue) && numValue >= 0;
      }
    }
  },
  leaveStructure: {},
};

export const validateField = (fieldName, value, rules, allData) => {
  console.log("validateField", fieldName)
  const rule = rules[fieldName];

  if (!rule) return { isValid: true, message: '' };

  let isValid = true;
  let message = '';

  // Check required field
  if (rule.required) {
    // Handle different types of values
    if (value === undefined || value === null) {
      isValid = false;
      message = rule.message;
    } else if (typeof value === 'string' && value.trim() === '') {
      isValid = false;
      message = rule.message;
    } else if (typeof value === 'object') {
      if (!value.name && !value.code) {
        isValid = false;
        message = rule.message;
      }
    }
  }

  // Apply custom validation if field passes required check
  if (isValid) {
    // Check if we have a custom validation function
    if (rule.validate) {
      const customValid = rule.validate(value, allData);
      if (!customValid) {
        isValid = false;
        message = rule.message || 'Invalid value';
      }
    }
    
    // Default check for negative numbers if it's a numeric field
    // Check if value is a string that can be parsed as a number
    if (typeof value === 'string' && value.trim() !== '') {
      const numValue = parseFloat(value);
      if (!isNaN(numValue) && numValue < 0) {
        isValid = false;
        message = `${fieldName} cannot be negative`;
      }
    } else if (typeof value === 'number') {
      // Handle numeric values directly
      if (value < 0) {
        isValid = false;
        message = `${fieldName} cannot be negative`;
      }
    }
  }

  return { isValid, message };
};

// Update validateAllFields to pass allData
export const validateAllFields = (data, rules) => {

  const errors = {};
  let isValid = true;

  Object.keys(rules).forEach((fieldName) => {
    const validation = validateField(fieldName, data[fieldName], rules, data);
    if (!validation.isValid) {
      errors[fieldName] = validation.message;
      isValid = false;
    }
  });

  return { isValid, errors };
};
