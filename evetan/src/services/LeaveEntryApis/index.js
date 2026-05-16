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
    axios.post(`${ApiUrl}alm/api/leave/getEmpList`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const saveLeaveEntry = (payload, config = {}) =>
  handleRequest(
    axios.post(`${ApiUrl}alm/api/leave/saveRecord`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );

export const getAllLeaveEntry = async (payload, config = {}) => {
  return handleRequest(
    axios.post(`${ApiUrl}alm/api/leave/getFind`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};

export const getSingleLeave = (selectedRow, config = {}) =>
  handleRequest(
    axios.get(`${ApiUrl}alm/api/leave/getMoveRec?code=${selectedRow}`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
export const deleteLeaveEntry = (params = {}, payload, config = {}) => {
  console.log('Paramns', params);
  return handleRequest(
    axios.delete(`${ApiUrl}alm/api/leave/deleteRecord`, {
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
// export const fetchLeaveByCode = (payload, selectedRow, config = {}) =>
//   handleRequest(
//     axios.post(
//       `${ApiUrl}alm/api/leave/getAttendanceStatus?employeeCode=${selectedRow}`,
//       payload,
//       {
//         headers: {
//           'Content-Type': 'application/json',
//           ...config.headers, // Merge token and authKey
//         },
//       }
//     ),
//     true
//   );
export const fetchLeaveByCodeDoc = (payload, selectedRow, docId, config = {}) =>
  handleRequest(
    axios.post(
      docId !== ''
        ? `${ApiUrl}alm/api/leave/getAttendanceStatus?employeeCode=${selectedRow}&docId=${docId}`
        : `${ApiUrl}alm/api/leave/getAttendanceStatus?employeeCode=${selectedRow}`,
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
    axios.get(`${ApiUrl}alm/api/leave/get-modify-reason`, {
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
      `${ApiUrl}alm/api/leave/get-leave-modify-reason-details?code=${selectedRow}`,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers, // Merge token and authKey
        },
      }
    ),
    true
  );
