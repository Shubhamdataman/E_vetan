import axios from 'axios';
import { showToast } from '@dataman-erp/shared';
const apiUrl = 'http://192.168.6.45:1212/erp/api/datamanerp/';
// const apiUrl = '/api/datamanerp/';
const handleRequest = async (request) => {
  try {
    const response = await request;
    if (response?.status === 200) {
      if (response?.message) {
        showToast(message);
      }
      return response.data;
    }
  } catch (error) {
    console.error('API Error:', error);
    return null;
  }
};

export const getCompanies = (token, payload) =>
  handleRequest(
    axios.post(
      apiUrl + `get-companys?pltCode=${payload}`,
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
      apiUrl + `get-sites?compCode=${payload}`,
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
    axios.get(apiUrl + `get-permissions?siteCode=${payload}`, {
      headers: {
        Authorization: token,
      },
    })
  );
