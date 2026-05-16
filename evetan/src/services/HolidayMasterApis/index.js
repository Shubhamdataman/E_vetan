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

export const saveHolidayMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}alm/api/holiday/saveRecord`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getAllHoliday = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/holiday/getFind`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getSingleHoliday = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/holiday/getMoveRec?code=${selectedRow}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const deleteHolidayMaster = (selectedRow, payload, config = {}) => {
  return handleRequest(
    axios.delete(`${ApiUrl}alm/api/holiday/deleteRecord?code=${selectedRow}`, {
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};
export const updateHolidayMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}alm/api/holiday/saveRecord`, payload, {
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
    axios.get(`${ApiUrl}alm/api/holiday/get-modify-reason`, {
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
      `${ApiUrl}alm/api/holiday/get-holiday-modify-reason-details?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );

//DmSite
// http://192.168.6.45:1212/alm/api/holiday/get-sites-list?siteList
export const getAllSites = (payload = {}, config = {}, queryParams = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/holiday/get-sites-list?siteList`, payload, {
      // params: queryParams,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};

// http://192.168.6.45:1212/alm/api/holiday/get-sites?code=100010001
export const getSelectedSite = (selectedRow, payload, config = {}) => {
  return handleRequest(
    axios.post(
      `${ApiUrl}alm/api/holiday/get-sites?code=${selectedRow}`,
      payload,
      {
        // params: queryParams,
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      }
    ),
    true
  );
};

export const saveSiteApi = (selectedRow, payload, config = {}) =>
  handleRequest(
    axios.post(
      `${ApiUrl}alm/api/holiday/manage-sites-list?code=${selectedRow}`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
