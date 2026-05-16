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

export const fetchPayslipData = (params = {}, config = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}alm/api/paySlip/getPaySlipData`, {
      params,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true
  );
};
export const getEmployeesApi = async (config = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}alm/api/paySlip/getEmployeeList`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers, // Merge token and authKey
      },
    }),
    true
  );
};
