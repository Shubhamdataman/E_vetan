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

export const getCountryMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(
      `${ApiUrl}umm/api/get-country-by-code?countryCode=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

export const saveCountryMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}umm/api/save-countryMast`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const deleteCountryMaster = (selectedRow, payload, config = {}) => {
  console.log('rec', selectedRow, payload, config);

  return handleRequest(
    axios.delete(`${ApiUrl}umm/api/delete-country?code=${selectedRow}`, {
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};

export const getAllCountryMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}umm/api/get-countries`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getCurrencyCountryMaster = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}umm/api/get-currency`, {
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
    axios.get(`${ApiUrl}umm/api/get-modify-reason`, {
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
      `${ApiUrl}umm/api/get-countryMast-modify-reason-details?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
