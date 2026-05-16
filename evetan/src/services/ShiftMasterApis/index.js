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
export const getShiftMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `${ApiUrl}alm/api/shiftMast/get-shfitMast-by-code?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const saveShiftMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}alm/api/shiftMast/save-shiftMast`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const deleteShiftMaster = (selectedRow, payload, config = {}) => {
  return handleRequest(
    axios.delete(
      `${ApiUrl}alm/api/shiftMast/delete-shfitMast?code=${selectedRow}`,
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

export const getAllShiftMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/shiftMast/find-shfitMast`, payload, {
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
    axios.get(`${ApiUrl}alm/api/shiftMast/get-modify-reason`, {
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
      `${ApiUrl}alm/api/shiftMast/get-shiftMast-modify-reason-details?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
