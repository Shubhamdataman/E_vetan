// api.ts
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { YesNoOption } from '../../components/utils-ts/common';
import { showToast } from '@dataman-erp/shared-ts';

// Base configuration
const API_BASE_URL = 'http://192.168.6.45:1212/alm/api/leave-year-end';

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

export interface ApiError {
  code: string;
  description: string;
}

export interface ApiResponse<T = any> {
  status: string;
  data: T;
  error: string | ApiError[] | null;
  info: string | null;
}

export interface PaginatedApiResponse<T> extends ApiResponse<T[]> {
  page: number;
  size: number;
  totalCount: number;
  bop: boolean;
  eop: boolean;
}

// Save Record Request Type
export interface SaveRecordRequest {
  departmentCode: string;
  leaveYearEndDate: string;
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

    if (response.data.status === 'success' || response.data.status === 'fail') {
      return returnOnlyData ? response.data : response.data.data;
    } else {
      console.error('API Error:', response.data.error);
      return null;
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

// API Functions
export const getDepartment = (
  payload: PaginatedRequest,
  config: ApiConfig = {}
): Promise<PaginatedApiResponse<YesNoOption> | YesNoOption[] | null> => {
  return handleRequest<YesNoOption[]>(
    axios.post(`${API_BASE_URL}/get-departments`, payload, {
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
      return response as YesNoOption[];
    }
    return data as PaginatedApiResponse<YesNoOption>;
  });
};
export const processRecord = (
  queryParams: SaveRecordRequest,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.post(`${API_BASE_URL}/processing`, null, {
      params: queryParams,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

export const getLeaveYearEndDate = (config: ApiConfig = {}) => {
  return handleRequest(
    // Add the proper type here
    axios.get(`${API_BASE_URL}/get-leave-year-end-date`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    false
  );
};
