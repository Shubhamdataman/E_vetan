import axios from 'axios';
import { showToast } from '@dataman-erp/shared';

const ApiUrl = 'http://192.168.6.45:1212';

const handleRequest = async (request, returnFull = false) => {
  try {
    const response = await request;

    if (response?.status === 200) {
      if (response?.message) {
        showToast(response.message);
      }
      return returnFull ? response : response.data;
    }
  } catch (error) {
    console.error('API Error:', error);
    showToast('Something went wrong while making the API request', 'error');
    return null;
  }
};

//Department Master

export const getDepartmentMaster = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}/umm/api/get-department-by-code?code=${selectedRow}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const saveDepartmentMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}/umm/api/save-department-mast`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const deleteDepartmentMaster = (selectedRow, payload, config = {}) => {
  console.log('rec', selectedRow, payload, config);

  return handleRequest(
    axios.delete(
      `${ApiUrl}/umm/api/delete-department-mast?code=${selectedRow}`,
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

export const getAllDepartmentMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}/umm/api/get-all-departments`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getAllSites = (payload = {}, config = {}, queryParams = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}/umm/api/get-sites-list?siteList`, payload, {
      // params: queryParams,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};
export const getSelectedSite = (selectedRow, payload, config = {}) => {
  return handleRequest(
    axios.post(
      `${ApiUrl}/umm/api/department/get-sites?code=${selectedRow}`,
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
      `${ApiUrl}/umm/api/department/manage-sites-list?code=${selectedRow}`,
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
//Modify Reason
export const getModifyReasonsApi = (config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}/umm/api/get-modify-reason`, {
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
      `${ApiUrl}/umm/api/get-departmentMast-modify-reason-details?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
