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

export const saveEmployeeTypeMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}alm/api/empType/saveRecord`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getAllEmployeeType = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/empType/getFind`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getSingleEmployeeType = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/empType/getMoveRec?code=${selectedRow}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const deleteEmployeeTypeMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.delete(`${ApiUrl}alm/api/empType/deleteRecode?code=${selectedRow}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getLeaveStructure = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/empType/getTxtHLeaveNature`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

//Modify Reason
export const getModifyReasonsApi = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/empType/get-modify-reason`, {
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
      `${ApiUrl}alm/api/empType/get-emptypemast-modify-reason-details?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
