import axios from 'axios';
import { showToast } from '@dataman-erp/shared';

const ApiUrl = `${process.env.NX_API_BASE_URL}emc/api/`;
const ApiUrl2 = `${process.env.NX_API_BASE_URL}umm/api/`;

const handleRequest = async (
  request,
  returnFull = false,
  manageApi = false
) => {
  try {
    const response = await request;
    const apiResponse = response.data;
    if (response?.status === 200) {
      if (manageApi === true) {
        if (apiResponse?.message) {
          showToast(response.message);
        }
        return returnFull ? apiResponse : apiResponse.data;
      } else {
        if (response?.message) {
          showToast(response.message);
        }
        return returnFull ? response : response.data;
      }
    }
  } catch (error) {
    console.error('API Error:', error);
    // showToast('Something went wrong while making the API request', 'error');
    return null;
  }
};

// Gender API
export const getGender = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-gender`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Job Type API
export const getJobType = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-job-type`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Rule Code API
export const getRuleCode = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-rule-code`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Initials API
export const getInitials = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-initials`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Marital Status API
export const getMaritalStatus = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-maritalStatus`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Religion API
export const getReligion = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-religion`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Zone API
export const getZone = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-zone`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Blood Group API
export const getBloodGroup = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-BloodGroup`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Shift API
export const getShift = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-shift`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Leave Nature API
export const getLeaveNature = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-leaveNature`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Week Days API
export const getWeekDays = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-week-days`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Employee Left Type API
export const getEmployeeLeftType = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-employee-leftType`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Filter Nature API
export const getFilterNature = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-filterNature`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Designation API
export const getDesignation = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-designation`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Country API
export const getCountry = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-country`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Department API
export const getDepartment = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-department`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

// Employee Type API
export const getEmpType = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-empType`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
// TDS API
export const getTdsCategory = (payload, config = {}) =>
  handleRequest(
    axios.post(
      `${ApiUrl}get-tdsCategory`,
      { payload },
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      }
    ),
    true
  );

// City API
export const getCity = (payload = {}, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}get-city`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    false
  );
};

// Area List
export const getAreaList = (payload, config = {}) => {
  return handleRequest(
    axios.post(
      `${ApiUrl}get-area-list`,
      { payload },
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      }
    ),
    true
  );
};

// Generic autocomplete API with pagination - UPDATED FOR PAYLOAD STRUCTURE
export const getAutocompletePagingData = (
  endpoint,
  payload = {},
  config = {}
) => {
  return handleRequest(
    axios.post(
      `${ApiUrl}${endpoint}`,
      { payload }, // Wrap in payload object as per your API structure
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      }
    ),
    true
  );
};

//Image Upload Api
export const uploadImage = (file, config) => {
  const formData = new FormData();
  formData.append('file', file);
  return handleRequest(
    axios.post(`${ApiUrl}upload-attachment`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config.headers,
      },
    }),
    false
  );
};
export const saveEmployeeMaster = (payload = {}, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}save-employee-master`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    false
  );
};
export const getAllEmployees = (payload = {}, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}get-all-employee`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    false
  );
};

export const getAllSites = (payload = {}, config = {}, queryParams = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl2}get-sites`, payload, {
      params: queryParams, // This should be at the root level of config
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};

export const moveRecEmployee = (queryParams = {}, config = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}get-employee-Mast`, {
      params: queryParams, // Move queryParams to params in config
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};

export const getModifyHistoryApi = (queryParams = {}, config = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}get-employeeMast-modify-reason-details`, {
      params: queryParams, // Move queryParams to params in config
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};
export const getModifyReason = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}/get-modify-reason`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

export const viewImage = (queryParams = {}, config = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}view-attachment`, {
      params: queryParams,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    false
  );
};

// Get All Attachments
export const getAllAttachments = (subCode, ruleCode, sno, config) => {
  return handleRequest(
    axios.get(`${ApiUrl}bank-detail/get-all-attachments`, {
      params: { subCode, ruleCode, sno },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    false,
    true
  );
};

export const deleteAttachment = (params, config) => {
  return handleRequest(
    axios.delete(`${ApiUrl}delete-employee-attachment`, {
      params,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true,
    true
  );
};

export const giveRemark = (params, config) => {
  return handleRequest(
    axios.put(
      `${ApiUrl}update-attachment-remark`,
      null, // Empty body
      {
        params: params, // Send as query parameters
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      }
    ),
    true,
    true
  );
};

// Save Uploaded Attachment
export const saveUploadedAttachment = (formData, config) => {
  return handleRequest(
    axios.post(`${ApiUrl}bank-detail/save-uploaded-attachment`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config.headers,
      },
    }),
    true,
    true
  );
};

// Get Default Value by Rule Code
export const getDefaultValueByRuleCode = (ruleCode, config) => {
  return handleRequest(
    axios.get(`${ApiUrl}bank-detail/get-getDefaultValue-by-ruleCode`, {
      params: { ruleCode },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    false,
    true
  );
};

export const checkUserAvailability = (userName, config) => {
  return handleRequest(
    axios.get(`${ApiUrl}employeeMast/get-user-availability`, {
      params: { userName },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true,
    true
  );
};

export const saveUserMaster = (payload, config) => {
  return handleRequest(
    axios.post(`${ApiUrl}employeeMast/save-user-master`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true,
    true
  );
};

export const getUserRole = (siteCode, payload, config) => {
  return handleRequest(
    axios.post(`${ApiUrl}employeeMast/get-user-role`, payload, {
      params: { siteCode },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true,
    true
  );
};

export const deleteEmp = (queryParams, payload, config) => {
  return handleRequest(
    axios.delete(`${ApiUrl}delete-employee-mast`, {
      params: queryParams,
      data: payload, // Include payload in the request body
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true,
    true
  );
};

export const getAllowancesCaption = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}getAllowancesCaption`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

export const getDefaultValues = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}get-default-value`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
