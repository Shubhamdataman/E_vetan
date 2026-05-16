// Helper function for date formatting (already exists in mapData)
const formatDate = (dateString) => {
  if (!dateString || dateString === '') return '';
  try {
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return '';
    return date.toISOString().split('T')[0];
  } catch (error) {
    return '';
  }
};

const createNestedObject = (name, code) => ({
  name: name || '',
  code: code || '',
});

/**
 * Maps API response data to match Redux state structure
 * @param {Object} apiData - Data from the API response
 * @returns {Object} - Mapped data for Redux state
 */
export const mapData = (apiData) => {
  // Helper function to safely convert dates
  const formatDate = (dateString) => {
    if (!dateString || dateString === '') return '';
    try {
      // Convert "06-Dec-2025" to "2025-12-06" format
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return '';
      return date.toISOString().split('T')[0];
    } catch (error) {
      console.warn('Date conversion error:', dateString, error);
      return '';
    }
  };

  // Helper function to create nested objects

  // Helper function to create nested objects
  const createNestedCityObject = (name, code) => ({
    cityname: name || '',
    citycode: code || '',
  });

  return {
    // Basic information
    sgslSiteCode: apiData.sgslSiteCode,
    subCode: apiData?.subCode,
    salutation: createNestedObject(apiData?.initialCode, apiData?.initialName), // Not in API
    name: apiData.name || '',
    displayName: apiData.displayName || '',
    loginUserName: apiData.loginUserName || '', // Not in API
    gender: createNestedObject(
      apiData.genderName || '',
      apiData.genderCode || ''
    ),
    manualCode: apiData.manualCode || '',
    maritalStatus: createNestedObject(
      apiData.maritalStatusName || '',
      apiData.maritalStatusCode || ''
    ),
    spouse: apiData.spouseName || '',
    religion: createNestedObject(
      apiData.religionName || '',
      apiData.religionCode || ''
    ),
    employeeType: createNestedObject(
      apiData.empTypeName || '',
      apiData.employeeTypeCode || ''
    ),
    jobType: createNestedObject(
      apiData.jobTypeName || '',
      apiData.jobTypeCode || ''
    ),
    shift: createNestedObject(apiData.shiftName || '', apiData.shiftCode || ''),
    designation: createNestedObject(
      apiData.designationName || '',
      apiData.designationCode || ''
    ),
    department: createNestedObject(
      apiData.departmentName || '',
      apiData.departmentCode || ''
    ),
    fatherName: apiData.fatherName || '',

    // Permanent Address
    address: apiData.add1 || '',
    address2: apiData.add2 || '',
    city: createNestedCityObject(apiData.cityName, apiData.cityCode || ''),
    country: createNestedObject(apiData.countryName, apiData.countryCode || ''),
    pinCode: apiData.pin || '',

    // Temporary Address
    tempAddress: apiData.tempAdd1 || '',
    tempAddress2: apiData.tempAdd2 || '',
    tempCity: createNestedCityObject(
      apiData.tempCityName || '',
      apiData.tempCityCode || ''
    ),
    tempCountry: createNestedObject(
      apiData.tempCountryName || '',
      apiData.tempCountryCode || ''
    ),
    tempPincode: apiData.tempPinCode || '',

    // Contact Details
    phoneNo: apiData.phone || '',
    mobileNo: apiData.mobile || '',
    email: apiData.email || '',

    // Date Fields
    dateOfBirth: apiData.dateOfBirth,
    anniversaryDt: apiData.dateOfAnniversary,
    joiningDt: apiData.dateOfJoining,
    resignationDt: apiData.dateOfLeave,

    // Personal Details
    bloodGroup: createNestedObject(
      apiData.bloodGroupName || '',
      apiData.bloodGroupCode || ''
    ),
    pan: apiData.pan || '',
    aadhaarNo: apiData.aadhaarNo || '',
    biometricCode: apiData?.biometricCode, // Not in API
    bankAcNo: '', // Not in API (check if ifscCode is related)
    pfAcNo: apiData.pfAcNo || '',

    // License and Passport
    licenseNo: apiData.licenseNo || '',
    licenseExpiryDt: apiData.licenseExpiry,
    passportNo: apiData.passportNo || '',
    passportIssueDt: apiData.pissueDate,
    passportExpiryDt: apiData.pexpDate,
    passportIssuePlace: apiData.pissuePlace || '',

    // Additional Details
    qualification: apiData.qualification || '',
    isOutTimeRequired: apiData.isOutTime,
    remark: apiData.remark || '',
    isActive: apiData.isActive,
    isDailyWages: apiData.isDailyBasis,
    perDaySalary: apiData.perDayWages || '',

    // Attachment
    imageData: {},
    attachmentDTO: apiData.attachmentDTO || {},

    // Salary structure - preserve existing if needed
    // Note: This is in employeeSalaryStructureDTO in API

    // Keep master data as is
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
    },

    // Keep API state as is
    apiState: {
      loading: false,
      error: null,
      lastFetched: null,
    },
  };
};

/**
 * Maps API salary structure data to match salary structure Redux state
 * @param {Object} apiData - Data from the API response
 * @returns {Object} - Mapped salary structure data for Redux state
 */
export const mapSalaryData = (apiData) => {
  const salaryData = apiData?.employeeSalaryStructureDTO || {};

  // Helper function to convert string values to appropriate format
  const formatValue = (value) => {
    if (
      value === null ||
      value === undefined ||
      value === '' ||
      value === 'null'
    )
      return '';

    // Remove trailing ".00" from numeric strings if needed
    if (typeof value === 'string' && value.includes('.00')) {
      const numValue = parseFloat(value);
      if (!isNaN(numValue)) {
        // Check if it's actually an integer (ends with .00)
        if (value.endsWith('.00')) {
          return numValue.toFixed(0);
        }
        return numValue.toString();
      }
    }

    return value.toString();
  };

  return {
    grossSalary: formatValue(apiData.employeeSalaryStructureDTO?.grossSalary),
    currentBasic: formatValue(apiData.employeeSalaryStructureDTO?.basicPay),
    agp: formatValue(apiData.employeeSalaryStructureDTO?.agp),
    basicDaMerger: formatValue(
      apiData.employeeSalaryStructureDTO?.basicDaMergerper
    ),
    basicDaMergerAmt: formatValue(
      apiData.employeeSalaryStructureDTO?.basicDaMerger
    ),
    effectiveBasic: formatValue(
      apiData.employeeSalaryStructureDTO?.effectiveBasic
    ),

    daPer: formatValue(apiData.employeeSalaryStructureDTO?.daPer),
    daAmt: formatValue(apiData.employeeSalaryStructureDTO?.daAmt),
    daPerOn: apiData.employeeSalaryStructureDTO?.daPerOn, // Default as per initial state

    hraPer: formatValue(apiData.employeeSalaryStructureDTO?.hraPer),
    hraAmt: formatValue(apiData.employeeSalaryStructureDTO?.hraAmt),
    hraPerOn: apiData.employeeSalaryStructureDTO?.hraPerOn,

    conveyanceAllowancePer: formatValue(
      apiData.employeeSalaryStructureDTO?.conveyanceAllowPer
    ),
    conveyanceAllowanceAmt: formatValue(
      apiData.employeeSalaryStructureDTO?.conveyanceAllowAmt
    ),
    conveyanceAllowancePerOn:
      apiData.employeeSalaryStructureDTO?.conveyanceAllowPerOn,

    medicalAllowancePer: formatValue(
      apiData.employeeSalaryStructureDTO?.medicalAllowPer
    ),
    medicalAllowancePerOn:
      apiData.employeeSalaryStructureDTO?.medicalAllowPerOn,
    medicalAllowanceAmt: formatValue(
      apiData.employeeSalaryStructureDTO?.medicalAllowAmt
    ),

    educationAllowancePer: formatValue(
      apiData.employeeSalaryStructureDTO?.educationAllowPer
    ),
    educationAllowanceAmt: formatValue(
      apiData.employeeSalaryStructureDTO?.educationAllowAmt
    ),
    educationAllowancePerOn:
      apiData.employeeSalaryStructureDTO?.educationAllowPerOn,

    cityAllowancePer: formatValue(
      apiData.employeeSalaryStructureDTO?.cityAllowPer
    ),
    cityAllowanceAmt: formatValue(
      apiData.employeeSalaryStructureDTO?.cityAllowAmt
    ),
    cityAllowancePerOn: apiData.employeeSalaryStructureDTO?.cityAllowPerOn,

    splAllowancePer: formatValue(
      apiData.employeeSalaryStructureDTO?.specialAllowPer
    ),
    splAllowanceAmt: formatValue(
      apiData.employeeSalaryStructureDTO?.specialAllowAmt
    ),
    splAllowancePerOn: apiData.employeeSalaryStructureDTO?.specialAllowPerOn,

    dressAllowancePer: formatValue(
      apiData.employeeSalaryStructureDTO?.dressAllowPer
    ),
    dressAllowanceAmt: formatValue(
      apiData.employeeSalaryStructureDTO?.dressAllowAmt
    ),
    dressAllowancePerOn: apiData.employeeSalaryStructureDTO?.dressAllowPerOn,

    helperAllowancePer: formatValue(
      apiData.employeeSalaryStructureDTO?.helperAllowPer
    ),
    helperAllowanceAmt: formatValue(
      apiData.employeeSalaryStructureDTO?.helperAllowAmt
    ),
    helperAllowancePerOn: apiData.employeeSalaryStructureDTO?.helperAllowPerOn,

    otherAllowance1Per: formatValue(
      apiData.employeeSalaryStructureDTO?.other1AllowPer
    ),
    otherAllowance1Amt: formatValue(
      apiData.employeeSalaryStructureDTO?.other1AllowAmt
    ),
    otherAllowance1PerOn: apiData.employeeSalaryStructureDTO?.other1AllowPerOn,

    otherAllowance2Per: formatValue(
      apiData.employeeSalaryStructureDTO?.other2AllowPer
    ),
    otherAllowance2Amt: formatValue(
      apiData.employeeSalaryStructureDTO?.other2AllowAmt
    ),
    otherAllowance2PerOn: apiData.employeeSalaryStructureDTO?.other2AllowPerOn,

    otherAllowance3Per: formatValue(
      apiData.employeeSalaryStructureDTO?.other3AllowPer
    ),
    otherAllowance3Amt: formatValue(
      apiData.employeeSalaryStructureDTO?.other3AllowAmt
    ),
    otherAllowance3PerOn: apiData.employeeSalaryStructureDTO?.other3AllowPerOn,
    otherAllowance4Per: formatValue(
      apiData.employeeSalaryStructureDTO?.other4AllowPer
    ),
    otherAllowance4Amt: formatValue(
      apiData.employeeSalaryStructureDTO?.other4AllowAmt
    ),
    otherAllowance4PerOn: apiData.employeeSalaryStructureDTO?.other4AllowPerOn,

    otherAllowance5Per: formatValue(
      apiData.employeeSalaryStructureDTO?.other5AllowPer
    ),
    otherAllowance5Amt: formatValue(
      apiData.employeeSalaryStructureDTO?.other5AllowAmt
    ),
    otherAllowance5PerOn: apiData.employeeSalaryStructureDTO?.other5AllowPerOn,

    pfBasic: formatValue(apiData.employeeSalaryStructureDTO?.pfBasic),
    tdsDeductionPm: formatValue(apiData.employeeSalaryStructureDTO?.tdsAmt),
    otherDeduction1: formatValue(
      apiData.employeeSalaryStructureDTO?.other1DedAmt
    ),
    otherDeduction2: formatValue(
      apiData.employeeSalaryStructureDTO?.other2DedAmt
    ),
    vpfPer: formatValue(apiData.employeeSalaryStructureDTO?.vpfPer),
  };
};

/**
 * Maps API data to match details1 Redux state structure
 * @param {Object} apiData - Data from the API response
 * @returns {Object} - Mapped details1 data for Redux state
 */
export const mapDetails1Data = (apiData) => {
  // Helper function to convert boolean strings to 0/1
  const boolToInt = (value) => {
    if (value === null || value === undefined) return '';
    if (value === 'true' || value === true) return '1';
    if (value === 'false' || value === false) return '0';
    return value.toString();
  };

  // Helper function to convert numeric strings
  const formatValue = (value) => {
    if (
      value === null ||
      value === undefined ||
      value === '' ||
      value === 'null'
    )
      return '';
    return value.toString();
  };

  // Get salary data for PF/ESI related fields
  const salaryData = apiData?.employeeSalaryStructureDTO || {};

  return {
    isOtApplicable: boolToInt(apiData.isOt),
    isprofessionalTax: boolToInt(
      salaryData.isProfessionalTax || apiData.isProfessionalTax
    ),
    isGratuity: boolToInt(salaryData.isGratuity || apiData.isGratuity), // Default to 1
    isWeekRest: boolToInt(apiData.isWeeklyRest),
    offDay: createNestedObject(
      formatValue(apiData.weekRestDayName),
      formatValue(apiData.weekRestDayCode)
    ),
    isBonus: '0', // Not in API, default to 0
    isEsiApplicable: boolToInt(salaryData.isESI || apiData.isESI),
    isPfApplicable: boolToInt(salaryData.isPF),
    // pfApplicableAmt: formatValue(salaryData.pfBasic || apiData.pfBasic),
    isApplyPfLimit: boolToInt(
      salaryData.isApplyPfLimit || apiData.isApplyPfLimit
    ),
    isApplyPension: boolToInt(salaryData.isPension || apiData.isPension),
    isFixPfBasic: boolToInt(salaryData.isFixPfBasic || apiData.isFixPfBasic),
    salaryPaymentMode: createNestedObject(
      apiData.salaryPayModeName || '',
      apiData.salaryPayModeCode || ''
    ),
    leftOn: apiData.dateOfLeave,
    reason: {
      name: formatValue(apiData.leftTypeName),
      code: formatValue(apiData.leftTypeCode),
    },
    licPno: formatValue(apiData.licPno),
    gNo: '', // Not in API
  };
};

/**
 * Maps API leave structure data to match Redux state structure
 * @param {Object} apiData - Data from the API response
 * @returns {Object} - Mapped leave structure data for Redux state
 */
export const mapLeaveStructureData = (apiData) => {
  const leaveStructureData = apiData?.empLeaveStructureDTO || [];

  if (!Array.isArray(leaveStructureData) || leaveStructureData.length === 0) {
    return {
      empLeaveStructureDTO: [],
    };
  }

  const mappedLeaveStructure = leaveStructureData.map((leaveItem) => ({
    leaveNatureCode: leaveItem.leaveNatureCode?.toString() || '',
    leaveNatureName: leaveItem.leaveNatureName || '',
    openingCount: parseFloat(leaveItem.openingCount) || 0,
    currentCount: parseFloat(leaveItem.currentCount) || 0,
    leaveCount: parseFloat(leaveItem.leaveCount) || 0,
    consumedCount: parseFloat(leaveItem.consumedCount) || 0,
    manualCode: leaveItem.manualCode || '',
    subCode: leaveItem.subCode || null,
    vSNo: leaveItem.vSNo || null,
  }));

  return {
    empLeaveStructureDTO: mappedLeaveStructure,
  };
};
/**
 * Alternative: Function to update only the fields that exist in API data
 * This preserves existing state for fields not present in API
 * @param {Object} currentState - Current Redux state
 * @param {Object} apiData - New API data
 * @param {Object} currentDetails1State - Current details1 state
 * @param {Object} currentSalaryState - Current salary structure state
 * @param {Object} currentLeaveStructureState - Current leave structure state
 * @returns {Object} - Updated state with API data merged
 */
export const moveRec = (
  currentState,
  apiData,
  currentSalaryState,
  currentDetails1State,
  currentLeaveStructureState
) => {
  const mappedEmployeeData = mapData(apiData);
  const mappedSalaryData = mapSalaryData(apiData);
  const mappedDetails1Data = mapDetails1Data(apiData);
  const mappedLeaveStructureData = mapLeaveStructureData(apiData);

  // Create a new object that merges current state with mapped API data
  // This preserves fields that exist in state but not in API
  const updatedEmployeeState = { ...currentState };

  // Update only the fields that exist in mappedEmployeeData
  Object.keys(mappedEmployeeData).forEach((key) => {
    // Skip masterData and apiState to preserve existing values
    if (key === 'masterData' || key === 'apiState') return;

    // For nested objects, do a shallow merge to preserve any existing properties
    if (
      typeof mappedEmployeeData[key] === 'object' &&
      mappedEmployeeData[key] !== null &&
      !Array.isArray(mappedEmployeeData[key])
    ) {
      updatedEmployeeState[key] = {
        ...currentState[key],
        ...mappedEmployeeData[key],
      };
    } else {
      updatedEmployeeState[key] = mappedEmployeeData[key];
    }
  });

  // Merge salary structure data into the salary structure state
  const updatedSalaryState = { ...currentSalaryState, ...mappedSalaryData };

  // Update details1 state
  const updatedDetails1State = {
    ...currentDetails1State,
    ...mappedDetails1Data,
  };

  // Update leave structure state
  const updatedLeaveStructureState = {
    ...mappedLeaveStructureData, // Use mapped data directly
  };

  return {
    employeeData: updatedEmployeeState,
    salaryData: updatedSalaryState,
    details1Data: updatedDetails1State,
    leaveStructureData: updatedLeaveStructureState,
  };
};
