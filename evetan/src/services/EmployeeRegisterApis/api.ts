// services/EmployeeRegisterApis/api.ts

import axios from 'axios';
import type { AxiosRequestConfig } from 'axios';
import type { ApiConfig } from '@dataman-erp/shared-ts';
// /alm/api/employeeregister/siteInfo
const BASE = `${process.env.NX_API_BASE_URL}alm/api/employeeregister`;

export const getEmployeeRegisterSiteInfo = (cfg: ApiConfig) =>
  axios.get(`${BASE}/siteInfo`, cfg).then((r) => r.data.data);

export const getEmployeeRegisterDepartment = (cfg: ApiConfig) =>
  axios.get(`${BASE}/getDepartment`, cfg).then((r) => r.data.data);


export const getEmployeeTypeMast = (cfg: ApiConfig) =>
  axios.get(`${BASE}/getEmployeeTypeMast`, cfg).then((r) => r.data.data);
export const getDesignation = (cfg: ApiConfig) =>
  axios.get(`${BASE}/getDesignation`, cfg).then((r) => r.data.data);

export const downloadEmployeeRegisterExcel = async (
  payload: any,
  cfg: ApiConfig,
  filename = 'employee_register.xlsx'
): Promise<void> => {
  try {
    const response = await axios.post<Blob>(`${BASE}/download`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...cfg.headers,
      },
      responseType: 'blob',
      timeout: cfg.timeout,
      params: cfg.params,
    } as AxiosRequestConfig);

    // Honour filename from Content-Disposition header if present
    const disposition = response.headers['content-disposition'] as
      | string
      | undefined;
    if (disposition) {
      const match =
        disposition.match(/filename\*=UTF-8''(.+)/i) ||
        disposition.match(/filename="?([^";]+)"?/i);
      if (match?.[1]) {
        filename = decodeURIComponent(match[1]);
      }
    }

    const url = window.URL.createObjectURL(
      new Blob([response.data], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      })
    );
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', filename);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.URL.revokeObjectURL(url);
  } catch (error) {
    console.error('Employee Register Excel Download Failed:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.error || error.message || 'Network error'
      );
    }
    throw error;
  }
};


export const YES_NO_OPTIONS = [
  { code: '0', name: 'No' },
  { code: '1', name: 'Yes' },
];

export const JOB_TYPE_OPTIONS = [
  { code: 'P', name: 'Permanent' },
  { code: 'T', name: 'Temporary' },
  { code: 'V', name: 'Visiting' },
];

export const REPORT_TYPE_OPTIONS = [
  { code: '1', name: 'Left' },
  { code: '2', name: 'Joining' },
  { code: '3', name: 'Employee' },
];
