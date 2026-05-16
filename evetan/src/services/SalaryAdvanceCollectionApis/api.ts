// api.ts
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

// Base configuration
// const API_BASE_URL = 'http://192.168.6.45:1212/lam/api/loan-receive';
const API_BASE_URL = `${process.env.NX_API_BASE_URL}lam/api/loan-receive`;

// Types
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
}

export interface PaginatedApiResponse<T> extends ApiResponse<T[]> {
  page: number;
  size: number;
  totalCount: number;
  bop: boolean;
  eop: boolean;
}

// Employee Details Types
export interface EmployeeDetail {
  manualCode: string;
  employeeName: string;
  departmentCode: string;
  departmentName: string;
  employeeCode: string;
}

// Save Record Request Type
export interface SaveRecordRequest {
  docId: string | null;
  vType: string | null;
  vno: string | null;
  recIdPrefix: string | null;
  recId: string | null;
  vPrefix: string | null;
  vDate: string;
  employeeCode: string;
  departmentCode: string;
  remark: string;
  amount: string;
  paymentModeCode: string;
  paymentModeName: string;
  bankName: string;
  chqNo: string;
  chqDate: string;
  clgDate: string | null;
  clgRemark: string | null;
  uName: string | null;
  preparedBy: string | null;
  preparedDt: string | null;
  siteCode: string | null;
  approvedBy: string | null;
  approvalDateTime: string | null;
  wtaCode: string | null;
  transferDt: string | null;
  u_EntDt_LatestLine: string | null;
  preparedByIP: string | null;
  preparedInfo: string | null;
  modifiedInfo: string | null;
  modifyReasonMdlDTO: ModifyReasonMdlDTO;
}

// Find Records Type
export interface FindRecord {
  docId: string;
  recId: string;
  departmentCode: string;
  employeeCode: string;
  departmentName: string;
  preparedBy: string;
  employeeName: string;
  manualCode: string;
}

// Move Record Type
export interface MoveRecordData {
  docId: string;
  vno: string;
  recIdPrefix: string;
  manualCode: string;
  recId: string;
  employeeCode: string;
  employeeName: string;
  departmentCode: string;
  departmentName: string;
  remark: string;
  amount: string;
  paymentModeCode: string;
  paymentModeName: string;
  bankName: string;
  chqNo: string;
  chqDate: string;
  clgDate: string | null;
  clgRemark: string | null;
  preparedBy: string;
  preparedDt: string;
  siteCode: string;
  approvedBy: string | null;
  approvalDateTime: string | null;
  wtaCode: string | null;
  transferDt: string | null;
  u_EntDt_LatestLine: string | null;
  preparedByIP: string;
  preparedInfo: string;
  modifiedInfo: string | null;
  modifyReasonMdlDTO: ModifyReasonMdlDTO | null;
  vprefix: string;
  uentDt: string | null;
  uname: string | null;
  vType: string;
  vDate: string | null;
}

// Modify Reason DTO (used in multiple requests)
export interface ModifyReasonMdlDTO {
  keyCode: string;
  keyValue: string;
  mode: string;
  remark: string;
  lstCancelReason: any | null;
}

// Modify Reason Types
export interface ModifyReasonOption {
  name: string;
  code: string;
}

export interface ModifyReasonDetail {
  keyCode: string | null;
  keyValue: string | null;
  docId: string;
  v_SNo: string | null;
  mode: string;
  modifyReason: string;
  remark: string;
  dateTime: string;
  userName: string;
  siteSName: string;
  // id: string | undefined | null;
}

export interface ModifyHistoryItem {
  id: string;
  reason: string;
  remark: string;
  mode: string;
  dateTime: string;
  userName: string;
  accountUnit: string;
}

// Configuration type
export interface ApiConfig {
  headers?: Record<string, string>;
  params?: Record<string, any>;
  timeout?: number;
}

// Generic request handler
export const handleRequest = async <T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
  returnOnlyData = false
): Promise<T | ApiResponse<T> | null> => {
  try {
    const response = await request;

    // if (response.data.status === 'success') {
      return returnOnlyData ? response.data : response.data.data;
    // }
    //  else {
    //   console.error('API Error:', response.data.error);
    //   throw new Error(response.data.error || 'Unknown error occurred');
    // }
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

// API Functions
export const getEmployeeDetails = (
  payload: PaginatedRequest,
  config: ApiConfig = {}
): Promise<PaginatedApiResponse<EmployeeDetail> | EmployeeDetail[] | null> => {
  return handleRequest<EmployeeDetail[]>(
    axios.post(`${API_BASE_URL}/get-employee-details`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  ).then((data) => {
    // When returnOnlyData is true, data will be EmployeeDetail[]
    // We need to reconstruct the paginated response
    const response: any = data;
    if (Array.isArray(response)) {
      return response as EmployeeDetail[];
    }
    return data as PaginatedApiResponse<EmployeeDetail>;
  });
};

export const saveLoanRecord = (
  payload: SaveRecordRequest,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.post(`${API_BASE_URL}/save-record`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

export const findLoanRecords = (
  payload: PaginatedRequest,
  config: ApiConfig = {}
): Promise<PaginatedApiResponse<FindRecord> | FindRecord[] | null> => {
  return handleRequest<FindRecord[]>(
    axios.post(`${API_BASE_URL}/get-find`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  ).then((data) => {
    const response: any = data;
    if (Array.isArray(response)) {
      return response as FindRecord[];
    }
    return data as PaginatedApiResponse<FindRecord>;
  });
};

export const getMoveRecord = (
  docId: string,
  config: ApiConfig = {}
): Promise<MoveRecordData | ApiResponse<MoveRecordData> | null> => {
  return handleRequest<MoveRecordData>(
    axios.get(`${API_BASE_URL}/get-moveRec`, {
      params: { docId },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    false
  );
};

export const deleteLoanRecord = (
  docId: string,
  payload?: ModifyReasonMdlDTO,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.delete(`${API_BASE_URL}/delete-record`, {
      params: { docId },
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

export const getModifyReasons = (
  config: ApiConfig = {}
): Promise<ModifyReasonOption[] | ApiResponse<ModifyReasonOption[]> | null> => {
  return handleRequest<ModifyReasonOption[]>(
    axios.get(`${API_BASE_URL}/get-modify-reason`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

export const getModifyReasonDetails = (
  code: string,
  config: ApiConfig = {}
): Promise<ModifyReasonDetail[] | ApiResponse<ModifyReasonDetail[]> | null> => {
  return handleRequest<ModifyReasonDetail[]>(
    axios.get(`${API_BASE_URL}/get-modify-reason-details`, {
      params: { code },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};
