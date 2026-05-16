// attendanceSheetApi.ts
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

// ─── Base URL ─────────────────────────────────────────────────────────────────

const API_BASE_URL = `${process.env.NX_API_BASE_URL}alm/api/attendanceSheet`;
const EXCEL_BASE_URL = `${process.env.NX_API_BASE_URL}alm/api/excel`;

// ─── Shared Types ─────────────────────────────────────────────────────────────

export interface ApiResponse<T = any> {
  status: string;
  data: T;
  error: string | null;
  info: string | null;
  page?: number;
  size?: number;
  totalCount?: number;
  bop?: boolean;
  eop?: boolean;
}

export interface ApiConfig {
  headers?: Record<string, string>;
  params?: Record<string, any>;
  timeout?: number;
}

// ─── Domain Types ─────────────────────────────────────────────────────────────

export interface SiteInfo {
  sitename: string;
  sitecode: string;
}

export interface DepartmentInfo {
  departmentname: string;
  departmentcode: string;
}

export interface EmployeeInfo {
  employeeName: string;
  employeeCode: string;
}

export interface RecordType {
  name: string;
  code: string;
}

export interface DesignationInfo {
  designationName: string;
  designationCode: string;
  departmentname: string;
}

export interface DistributorInfo {
  distributorName: string;
  distributorCode: string;
  regionName: string;
}

// ─── Excel Download Types ─────────────────────────────────────────────────────

/** A generic field wrapper used in the Excel download request body. */
export interface ExcelField {
  fieldCaption: string;
  text: string;
  tag?: string | number;
  tag2nd?: string;
}

export interface ExcelDownloadRequest {
  fromDate: ExcelField;
  toDate: ExcelField;
  siteHelp: ExcelField;
  department: ExcelField;
  employee: ExcelField;
  recordType: ExcelField;
}

// ─── Generic Request Handler ──────────────────────────────────────────────────

export const handleRequest = async <T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
  returnFullResponse = false
): Promise<T | ApiResponse<T> | null> => {
  try {
    const response = await request;
    if (response.data.status === 'success') {
      return returnFullResponse ? response.data : response.data.data;
    }
    console.error('API Error:', response.data.error);
    throw new Error(response.data.error || 'Unknown error occurred');
  } catch (error) {
    console.error('Request Failed:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.error || error.message || 'Network error'
      );
    }
    throw error;
  }
};

// ─── API Functions ────────────────────────────────────────────────────────────

/**
 * GET /alm/api/attendanceSheet/siteInfo
 * Returns list of sites.
 */
export const getSiteInfo = (
  config: ApiConfig = {}
): Promise<SiteInfo[] | ApiResponse<SiteInfo[]> | null> =>
  handleRequest<SiteInfo[]>(
    axios.get(`${API_BASE_URL}/siteInfo`, {
      headers: { 'Content-Type': 'application/json', ...config.headers },
      ...config,
    } as AxiosRequestConfig)
  );

/**
 * GET /alm/api/attendanceSheet/getDepartment
 * Returns list of departments.
 */
export const getDepartment = (
  config: ApiConfig = {}
): Promise<DepartmentInfo[] | ApiResponse<DepartmentInfo[]> | null> =>
  handleRequest<DepartmentInfo[]>(
    axios.get(`${API_BASE_URL}/getDepartment`, {
      headers: { 'Content-Type': 'application/json', ...config.headers },
      ...config,
    } as AxiosRequestConfig)
  );

/**
 * GET /alm/api/attendanceSheet/getEmployee?departmentcode={departmentcode}
 * Returns employees filtered by department code.
 * Pass empty string / undefined to get all employees.
 */
export const getEmployee = (
  departmentcode: any,
  config: ApiConfig = {}
): Promise<EmployeeInfo[] | ApiResponse<EmployeeInfo[]> | null> =>
  handleRequest<EmployeeInfo[]>(
    axios.get(`${API_BASE_URL}/getEmployee`, {
      params: { departmentCode: departmentcode },
      headers: { 'Content-Type': 'application/json', ...config.headers },
      ...config,
    } as AxiosRequestConfig)
  );

// ─── Excel Download ───────────────────────────────────────────────────────────

/**
 * POST /alm/api/excel/download
 *
 * Downloads an attendance Excel report as a Blob and triggers a browser
 * file-save. Pass a `token` (Bearer) via `config.headers` if you store the
 * JWT outside of a global axios default.
 *
 * @param payload  - The filter criteria for the report.
 * @param token    - Optional Bearer JWT. If omitted the function relies on any
 *                   globally configured axios Authorization header.
 * @param filename - Suggested file name for the download (default: "attendance.xlsx").
 *
 * @example
 * await downloadAttendanceExcel(
 *   {
 *     fromDate:   { fieldCaption: 'From Date', text: '01/01/2026', tag2nd: '' },
 *     toDate:     { fieldCaption: 'To Date',   text: '01/31/2026', tag: '', tag2nd: '' },
 *     siteHelp:   { fieldCaption: 'Site',       text: '',  tag: '1', tag2nd: '1' },
 *     department: { fieldCaption: 'Department', text: 'Production', tag: 1000100000000000008, tag2nd: '1' },
 *     employee:   { fieldCaption: 'Employee',   text: '',  tag: '', tag2nd: '' },
 *     recordType: { fieldCaption: 'Record Type', text: 'I', tag: '1', tag2nd: '' },
 *   },
 *   jwtToken
 * );
 */
export const downloadAttendanceExcel = async (
  payload: any,
  filename = 'attendance.xlsx',
  config: ApiConfig = {}
): Promise<void> => {
  try {
    const response = await axios.post<Blob>(
      `${EXCEL_BASE_URL}/download`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
        responseType: 'blob',
        timeout: config.timeout,
        params: config.params,
      } as AxiosRequestConfig
    );

    // Honour a filename supplied by the server (Content-Disposition), if any.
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

    // Create a temporary anchor and programmatically click it to save the file.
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
    console.error('Excel Download Failed:', error);
    if (axios.isAxiosError(error)) {
      throw new Error(
        error.response?.data?.error || error.message || 'Network error'
      );
    }
    throw error;
  }
};

/**
 * Static record types — no API needed.
 * (1: Late Coming, 2: Early Going, 3: Both)
 */
export const RECORD_TYPE_OPTIONS: RecordType[] = [
  { name: 'Late Coming', code: '1' },
  { name: 'Early Going', code: '2' },
  { name: 'Both Late Coming and Early Going', code: '3' },
];

// NOTE: Designation and Distributor endpoints — add when available.
// export const getDesignation = ...
// export const getDistributor = ...
