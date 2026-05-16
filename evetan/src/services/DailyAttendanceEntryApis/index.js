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
    axios.post(
      `${ApiUrl}alm/api/dailyAttendance/getTxtHelpDepartment`,
      payload,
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
export const fillAttendanceAPI = (params = {}, config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/dailyAttendance/getTxtHelpEmployeeList`, {
      params,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
export const getShifthelp = async (config = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}alm/api/dailyAttendance/getTxtHelpShiftMaster`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};
export const getAttendanceStatusHelp = async (params = {}, config = {}) => {
  console.log('Params->', params);
  return handleRequest(
    axios.get(`${ApiUrl}alm/api/dailyAttendance/getTxtHelpAttendStatus`, {
      params,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};
export const getSingleDetail = (queryParams = {}, config = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}alm/api/dailyAttendance/getEmployeeMoveRec`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
      params: queryParams,
    }),
    true
  );
};
export const getAllAttendanceEntryMaster = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/dailyAttendance/getFind`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};
export const saveAttendanceEntryMaster = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}alm/api/dailyAttendance/saveRecord`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const deleteAttendanceEntryMaster = (
  selectedRow,
  payload,
  config = {}
) => {
  const encodedSelectedRow = encodeQueryParamsToBase64(selectedRow);
  const params = {
    searchKey: encodedSelectedRow,
  };
  return handleRequest(
    axios.delete(`${ApiUrl}alm/api/dailyAttendance/deleteByCode`, {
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
    axios.get(`${ApiUrl}alm/api/dailyAttendance/get-modify-reason`, {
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
      `${ApiUrl}alm/api/dailyAttendance/get-dailyattendance-modify-reason-details`,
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
