import axios from 'axios';

// const apiUrl = 'http://192.168.6.45:1212/auth/api/datamanerp/';
const apiUrl = `${process.env.NX_API_BASE_URL}auth/api/datamanerp/`;
// const pcsDataUrl = 'http://192.168.6.45:1212/erp/api/datamanerp/';
const pcsDataUrl = `${process.env.NX_API_BASE_URL}erp/api/datamanerp/`;
// const apiUrl = 'http://192.168.6.45:1212/auth/api/datamanerp/';
// const pcsDataUrl = 'http://192.168.6.45:1212/erp/api/datamanerp/';
const myConfigName = 'Evetan';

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

export const getCompanies = (token, payload) =>
  handleRequest(
    axios.post(
      pcsDataUrl + `get-companys?pltCode=${payload}`,
      {},
      {
        headers: {
          Authorization: token,
        },
      }
    )
  );

export const getSites = (token, payload) =>
  handleRequest(
    axios.post(
      pcsDataUrl + `get-sites?compCode=${payload}`,
      {},
      {
        headers: {
          Authorization: token,
        },
      }
    )
  );

export const getUserPermission = (token, payload) =>
  handleRequest(
    axios.get(pcsDataUrl + `get-permissions?siteCode=${payload}`, {
      headers: {
        Authorization: token,
      },
    })
  );
