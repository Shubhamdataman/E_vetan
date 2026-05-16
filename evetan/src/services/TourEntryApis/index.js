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
export const getEmployeesApi = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/tour-entry/getEmpList`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};
export const getCityApi = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/tour-entry/get-city`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};
export const saveTourEntry = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}alm/api/tour-entry/saveRecord`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getAllTourEntry = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/tour-entry/getFind`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getSingleTour = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/tour-entry/getMoveRec?code=${selectedRow}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const deleteTourEntry = (selectedRow, payload, config = {}) => {
  return handleRequest(
    axios.delete(
      `${ApiUrl}alm/api/tour-entry/deleteRecord?code=${selectedRow}`,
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

//Modify Reason
export const getModifyReasonsApi = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/tour-entry/get-modify-reason`, {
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
      `${ApiUrl}alm/api/tour-entry/get-tour-modify-reason-details?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
