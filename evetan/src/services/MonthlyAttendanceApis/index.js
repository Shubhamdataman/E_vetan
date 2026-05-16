import axios from 'axios';
import { showToast } from '@dataman-erp/shared';
import { encodeQueryParamsToBase64 } from '../../components/utils/base64Query';

const ApiUrl = 'http://192.168.6.45:1212/';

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
export const getEnviroApi = async (config = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}alm/api/dailyAttendance/getTxtHelpEnviro`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};
export const getDepartmentApi = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/monthlyattendance/getDepartment`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};
export const getEmployeesApi = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/leave/getEmpList`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const fillAttendanceAPI = (params = {}, config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/monthlyattendance/status`, {
      params,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
export const fillAttendanceSingleAPI = (params = {}, config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/monthlyattendance/singleEmployee`, {
      params,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );

export const getSingleDetail = (params = {}, config = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}alm/api/monthlyattendance/getMoveRec`, {
      params,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};
export const getAllAttendanceEntryMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/monthlyattendance/getFindRec`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};
export const saveAttendanceEntryMaster = (params = {}, payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}alm/api/monthlyattendance/saveRecord`, payload, {
      params,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const deleteAttendanceEntryMaster = (
  params = {},
  payload,
  config = {}
) => {
  return handleRequest(
    axios.delete(`${ApiUrl}alm/api/monthlyattendance/deleteRec`, {
      params,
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
    axios.get(`${ApiUrl}alm/api/monthlyattendance/get-modify-reason`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getModifyHistoryApi = (selectedRow, config = {}) => {
  const encodedSelectedRow = encodeQueryParamsToBase64(selectedRow);
  const params = {
    code: encodedSelectedRow,
  };
  return handleRequest(
    axios.get(
      `${ApiUrl}alm/api/monthlyattendance/get-monthly-attendance-modify-reason-details`,
      {
        params,
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
};
export const checkMissingAttendance = (config = {}, params = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}alm/api/monthlyattendance/checkMissingAttendance`, {
      params,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    false
  );
};
