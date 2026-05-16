// leaveApprovalApi.ts
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

// Base configuration
const API_BASE_URL = 'http://192.168.6.45:1212/alm/api/leaveapproval';

// ─── Shared Types ────────────────────────────────────────────────────────────

export interface Filter {
  field: string;
  operator: string;
  value: string;
  dataType: string;
}

export interface Sort {
  field: string;
  order: 'asc' | 'desc';
}

export interface PaginatedRequest {
  filters: Filter[];
  sort?: Sort[];
  page: string;
  size: string;
}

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

// ─── Domain Types ─────────────────────────────────────────────────────────────

/**
 * Department as returned by getDepartment
 */
export interface Department {
  departmentname: string;
  departmentcode: string;
}

/**
 * Status codes:
 *   "0" = Pending
 *   "1" = Approved
 *   "2" = Rejected  (used when calling updateStatus)
 */
export type LeaveStatusCode = '0' | '1' | '2' | string;

/**
 * A single leave approval record.
 * Matches the shape returned by getLeaveApprovalList.
 */
export interface LeaveApprovalItem {
  docId: string;
  leaveApplyDate: string; // e.g. "07-Mar-2026"
  totalDays: string;
  fromDate: string; // e.g. "01-Jan-2026"
  toDate: string;
  remark: string;
  statusCode: LeaveStatusCode;
  employeeManualCode: string;
  employeeCode: string;
  employeeName: string;
  departmentCode: string;
  departmentName: string;
  leaveNature: string;
  leaveNatureCode: string;
  presentValue: string;
  absentValue: string;
  leaveValue: string;
  u_entdt_latestline: string | null;
}

/**
 * Request body for updateStatus.
 * Identical shape to LeaveApprovalItem — send the full record with an updated statusCode.
 */
export type UpdateLeaveStatusRequest = LeaveApprovalItem;

// ─── Configuration ────────────────────────────────────────────────────────────

export interface ApiConfig {
  headers?: Record<string, string>;
  params?: Record<string, any>;
  timeout?: number;
}

// ─── Generic Request Handler ──────────────────────────────────────────────────

/**
 * Wraps every Axios call:
 *  - returnOnlyData = false  →  returns response.data.data  (the payload)
 *  - returnOnlyData = true   →  returns response.data        (full ApiResponse wrapper)
 */
export const handleRequest = async <T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
  returnOnlyData = false
): Promise<T | ApiResponse<T> | null> => {
  try {
    const response = await request;

    if (response.data.status === 'success') {
      return returnOnlyData ? response.data : response.data.data;
    } else {
      console.error('API Error:', response.data.error);
      throw new Error(response.data.error || 'Unknown error occurred');
    }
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
 * Get all departments available for leave approval.
 *
 * Method : POST
 * URI    : /alm/api/leaveapproval/getDepartment
 */
export const getDepartment = (
  config: ApiConfig = {}
): Promise<Department[] | ApiResponse<Department[]> | null> => {
  return handleRequest<Department[]>(
    axios.post(`${API_BASE_URL}/getDepartment`, {}, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    false
  );
};

/**
 * Get the list of leave approval records for a department.
 *
 * Method : GET
 * URI    : /alm/api/leaveapproval/getLeaveApprovalList?departmentCode={departmentCode}
 *
 * @param departmentCode  The department code to filter by.
 */
export const getLeaveApprovalList = (
  departmentCode: string,
  selectedStatusCode: string,
  config: ApiConfig = {}
): Promise<LeaveApprovalItem[] | ApiResponse<LeaveApprovalItem[]> | null> => {
  return handleRequest<LeaveApprovalItem[]>(
    axios.get(`${API_BASE_URL}/getLeaveApprovalList`, {
      params: {
        departmentCode: departmentCode,
        statusCode: selectedStatusCode,
      },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    false
  );
};

/**
 * Update the approval status of a leave record.
 *
 * Send the full LeaveApprovalItem back with the updated `statusCode`:
 *   "1" → Approve
 *   "2" → Reject
 *
 * Method : POST
 * URI    : /alm/api/leaveapproval/updateStatus
 *
 * @param payload  The full leave record with the new statusCode.
 */
export const updateLeaveStatus = (
  payload: UpdateLeaveStatusRequest,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.post(`${API_BASE_URL}/updateStatus`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};
