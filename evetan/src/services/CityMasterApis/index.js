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

export const getDistrictsApi = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}umm/api/get-district`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};
export const getStatesApi = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}umm/api/get-states`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getCountryApi = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}emc/api/get-country`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getAllCityMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}umm/api/get-city`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const saveCityMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}umm/api/save-cityMast`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

//currency

export const getAllCurrency = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}umm/api/get-currencyMast`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getSingleCity = async (selectedRow, config = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}umm/api/get-city-by-code?cityCode=${selectedRow}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const deleteCityMaster = (selectedRow, payload, config = {}) => {
  console.log('rec', selectedRow, payload, config);

  return handleRequest(
    axios.delete(`${ApiUrl}umm/api/delete-city?cityCode=${selectedRow}`, {
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};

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
      `${ApiUrl}umm/api/get-cityMast-modify-reason-details?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
