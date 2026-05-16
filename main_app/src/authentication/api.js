import axios from 'axios';
const apiUrl = `${process.env.NX_API_BASE_URL}auth/api/datamanerp/`;
const pcsDataUrl = `${process.env.NX_API_BASE_URL}erp/api/datamanerp/`;
const resetPasswordUrl =
  `${process.env.NX_API_BASE_URL}emc/api/employeeMast/reset-password`;
const myConfigName = 'Evetan';
const path = window.location.pathname; // "/kiosk/"
const segments = path.split('/').filter(Boolean);
const context = segments[0];

const handleRequest = async (request) => {
  try {
    const response = await request;
    if (response?.status === 200) {
      return response;
    }
  } catch (error) {
    console.error('API Error:', error);
    return error;
  }
};

export const login = (payload) =>
  handleRequest(
    axios.post(`${apiUrl}${myConfigName}/centralized-login-new`, payload)
  );

export const getpcsdata = (token) =>
  handleRequest(
    axios.post(
      `${pcsDataUrl}get-initial-pcs-data`,
      {},
      {
        headers: {
          Authorization: token,
        },
      }
    )
  );

export const resetPassword = (queryParams, config) =>
  handleRequest(
    axios.put(`${resetPasswordUrl}`, null, {
      params: queryParams,
      ...config,
    })
  );
