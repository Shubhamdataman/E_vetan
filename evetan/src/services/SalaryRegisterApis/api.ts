// services/SalaryRegisterApis/api.ts

import axios from 'axios';
import type { AxiosRequestConfig } from 'axios';
import type { ApiConfig } from '@dataman-erp/shared-ts';

const BASE = `${process.env.NX_API_BASE_URL}alm/api/salaryregister`;

export const getSalaryRegisterSiteInfo = (cfg: ApiConfig) =>
  axios.get(`${BASE}/siteInfo`, cfg).then((r) => r.data.data);

export const getSalaryRegisterDepartment = (cfg: ApiConfig) =>
  axios.get(`${BASE}/getDepartment`, cfg).then((r) => r.data.data);

export const getSalaryRegisterEmployee = (cfg: ApiConfig) =>
  axios.get(`${BASE}/getEmployee`, cfg).then((r) => r.data.data);

export const getEmployeeTypeMast = (cfg: ApiConfig) =>
  axios.get(`${BASE}/getEmployeeTypeMast`, cfg).then((r) => r.data.data);

export const getGroupBy = (cfg: ApiConfig) =>
  axios.get(`${BASE}/getGroupBy`, cfg).then((r) => r.data.data);

export const downloadSalaryRegisterExcel = async (
  payload: any,
  cfg: ApiConfig,
  filename = 'salary_register.xlsx'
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
    console.error('Salary Register Excel Download Failed:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.error || error.message || 'Network error'
      );
    }
    throw error;
  }
};

export const getGroupOptions = (_cfg: ApiConfig) =>
  Promise.resolve([
    { code: 'site', name: 'Site' },
    { code: 'department', name: 'Department' },
    { code: 'employeeType', name: 'Employee Type' },
    { code: 'employee', name: 'Employee' },
  ]);

export const PAY_MODE_OPTIONS = [
  { code: 'C', name: 'Cash' },
  { code: 'B', name: 'Bank' },
];

export const JOB_TYPE_OPTIONS = [
  { code: 'P', name: 'Permanent' },
  { code: 'T', name: 'Temporary' },
  { code: 'V', name: 'Visiting' },
];
