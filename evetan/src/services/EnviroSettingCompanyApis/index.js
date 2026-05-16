import axios from 'axios';
import { showToast } from '@dataman-erp/shared';

const ApiUrl = 'http://192.168.6.45:1212/';

const handleRequest = async (request, returnFull = false) => {
  try {
    const response = await request;

    if (response?.status === 200) {
      if (response?.message) {
        showToast(response.message); // fixed: showToast(message) → showToast(response.message)
      }
      return returnFull ? response : response.data;
    }
  } catch (error) {
    console.error('API Error:', error);
    showToast('Something went wrong while making the API request', 'error'); // optional fallback toast
    return null;
  }
};

export const getDepartmentGeneral = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/envirocompany/getAcGroupDepartmentCode`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const getEmployeeGeneral = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/envirocompany/getAcGroupEmployeeCode`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const saveEnvironmentCompanyMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}alm/api/envirocompany/saveRecord`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getEnvironmentCompany = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/envirocompany/getMoveRecord`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getDesignationMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `${ApiUrl}umm/api/get-designation-by-code?designationCode=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const deleteDesignationMaster = (selectedRow, payload, config = {}) => {
  console.log('rec', selectedRow, payload, config);

  return handleRequest(
    axios.delete(
      `${ApiUrl}umm/api/delete-designation?designationCode=${selectedRow}`,
      {
        data: payload,
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      }
    ),
    true
  );
};

export const getAllDesignationMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}umm/api/get-designation`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

//Modify Reason
export const getModifyReasonsApi = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/envirocompany/get-modify-reason`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getModifyHistoryApi = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `${ApiUrl}alm/api/envirocompany/get-modify-reason-details?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
