import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { showToast } from '@dataman-erp/shared-ts';

const ApiUrl = 'http://192.168.6.45:1212/lam/api/';

// Types
export interface ApiResponse<T> {
  status: string;
  data: T;
  error: string | null;
  info: string | null;
  page?: number;
  size?: number;
  totalCount?: number;
  bop?: boolean;
  eop?: boolean;
  message?: string;
}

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

export interface PaginationRequest {
  filters?: Filter[];
  sort?: Sort[];
  page: string;
  size: string;
}

export interface ModifyReasonMdlDTO {
  keyCode: string;
  keyValue: string;
  mode: string;
  remark: string;
  lstCancelReason?: string[] | null | any;
}

// Loan Type Interface
export interface LoanType {
  name: string;
  code: string;
}

// Employee Details Interface
export interface EmployeeDetail {
  manualCode: string;
  employeeName: string;
  departmentCode: string;
  departmentName: string;
  employeeCode: string;
}

// Loan Installment Interface
export interface LoanInstallmentDto {
  docId: string | null;
  vsno: string;
  installmentAmt: string;
  receiveAmt: string;
  isStatus: string;
  installmentDate: string;
}

// Save Loan Record Request
export interface SaveLoanRecordRequest {
  docId: string | null;
  vType: string | null;
  vno: string | null;
  recIdPrefix: string | null;
  recId: string | null;
  vPrefix: string | null;
  vDate: string;
  employeeCode: string | null | undefined;
  departmentCode: string | null | undefined;
  departmentName: string | null | undefined;
  remark: string;
  advanceAmt: string;
  totalInstallments: string;
  dueDate: string;
  installmentAmt: string;
  isOpening: string;
  uEntDt: string | null;
  uName: string | null;
  preparedBy: string | null;
  preparedDt: string | null;
  site_Code: string | null;
  approvedBy: string | null;
  approvalDateTime: string | null;
  wtaCode: string | null;
  transferDt: string | null;
  u_EntDt_LatestLine: string | null | undefined;
  preparedByIP: string | null;
  loanInstallmentDtoList: LoanInstallmentDto[];
  modifyReasonMdlDTO: ModifyReasonMdlDTO | null;
}

// Loan Record Detail Interface
export interface LoanRecordDetail {
  docId: string;
  loanType: string;
  vno: string;
  recIdPrefix: string;
  recId: string;
  employeeCode: string;
  employeeName: string;
  departmentCode: string;
  departmentName: string;
  remark: string;
  totalInstallments: string;
  dueDate: string;
  installmentAmt: string;
  isOpening: string;
  preparedBy: string;
  preparedDt: string;
  site_Code: string;
  approvedBy: string;
  approvalDateTime: string;
  wtaCode: string | null;
  transferDt: string | null;
  u_EntDt_LatestLine: string;
  preparedByIP: string | null;
  preparedInfo: string;
  modifiedInfo: string;
  approvedInfo: string;
  loanInstallmentDtoList: LoanInstallmentDto[];
  modifyReasonMdlDTO: any | null;
  uname: string;
  uentDt: string;
  vprefix: string;
  vType: string;
  vDate: string | null;
}

// Modify Reason Interfaces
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

// Add this type definition to your types file
export interface LoanRecordResponse {
  docId: string;
  loanType: string;
  vno: string;
  recIdPrefix: string;
  recId: string;
  manualCode: string;
  employeeCode: string;
  employeeName: string;
  departmentCode: string;
  departmentName: string;
  advanceAmt: string;
  remark: string;
  totalInstallments: string;
  dueDate: string;
  installmentAmt: string;
  isOpening: string;
  preparedBy: string;
  preparedDt: string;
  site_Code: string;
  approvedBy: string | null;
  approvalDateTime: string | null;
  wtaCode: string | null;
  transferDt: string | null;
  u_EntDt_LatestLine: string | null;
  preparedByIP: string | null;
  preparedInfo: string;
  modifiedInfo: string;
  approvedInfo: string | null;
  loanInstallmentDtoList: {
    docId: string;
    vsno: string;
    installmentAmt: string;
    receiveAmt: string;
    isStatus: string;
    installmentDate: string;
  }[];
  modifyReasonMdlDTO: any | null;
  uname: string;
  uentDt: string;
  vprefix: string;
  vType: string;
  vDate: string | null;
}

interface ApiConfig {
  headers?: Record<string, string>;
}

// Generic function to handle API requests
const handleRequest = async <T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
  returnFull = false
): Promise<T | ApiResponse<T> | null> => {
  try {
    const response = await request;
    const apiResponse = response.data;

    if (apiResponse?.status === 'success') {
      if (apiResponse?.message) {
        showToast('success', apiResponse.message);
      }
      return returnFull ? apiResponse : apiResponse.data;
    }
    return null;
  } catch (error) {
    console.error('API Error:', error);
    showToast('error', 'Something went wrong while making the API request');
    return null;
  }
};

// 1. Get Loan Types
// export const getLoanTypes = (
//   config: ApiConfig = {}
// ): Promise<LoanType[] | ApiResponse<LoanType[]> | null> => {
//   return handleRequest<LoanType[]>(
//     axios.get(`${ApiUrl}loan-advance/get-loanType`, {
//       headers: {
//         'Content-Type': 'application/json',
//         ...config.headers,
//       },
//     } as AxiosRequestConfig),
//     false
//   );
// };

// 2. Get Employee Details with pagination
export const getEmployeeDetails = (
  payload: PaginationRequest,
  config: ApiConfig = {}
): Promise<{ data: EmployeeDetail[]; totalCount: number }> => {
  return axios
    .post<ApiResponse<EmployeeDetail[]>>(
      `${ApiUrl}loan-advance/get-employee-details`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      }
    )
    .then((response) => {
      const apiResponse = response.data;

      // Note: In the response example, status is null but data is returned
      // We'll check for data instead of status === 'success'
      if (apiResponse?.data) {
        // Return the format DmSearchModal expects
        return {
          data: apiResponse.data || [],
          totalCount: apiResponse.totalCount || 0,
        };
      }

      throw new Error(apiResponse?.error || 'Failed to fetch employee details');
    })
    .catch((error) => {
      console.error('API Error:', error);
      showToast(
        'error',
        'Something went wrong while fetching employee details'
      );
      return {
        data: [],
        totalCount: 0,
      };
    });
};
// 3. Save Loan Record
export const saveLoanRecord = (
  payload: SaveLoanRecordRequest,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.post(`${ApiUrl}loan-advance/save-record`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

// 4. Get Loan Record Details
export const getLoanRecord = (
  docId: string,
  config: ApiConfig = {}
): Promise<LoanRecordResponse> => {
  return handleRequest(
    axios.get(`${ApiUrl}loan-advance/get-moveRec`, {
      params: { docId },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    false
  ) as Promise<LoanRecordResponse>;
};

// 5. Approve Loan
export const approveLoan = (
  docId: string,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.put(`${ApiUrl}loan-advance/approve-loanAdvance`, null, {
      params: { docId },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    true
  );
};

// 6. Delete Loan Record
export const deleteLoanRecord = (
  docId: string,
  payload?: ModifyReasonMdlDTO,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.delete(`${ApiUrl}loan-advance/delete-record`, {
      params: { docId },
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

// 7. Get Modify Reasons
export const getModifyReasons = (
  config: ApiConfig = {}
): Promise<ModifyReasonOption[] | ApiResponse<ModifyReasonOption[]> | null> => {
  return handleRequest<ModifyReasonOption[]>(
    axios.get(`${ApiUrl}loan-advance/get-modify-reason`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

// 8. Get Modify Reason Details
export const getModifyHistoryApi = (code: string, config: ApiConfig = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}loan-advance/get-modify-reason-details`, {
      params: { code },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

export const getAllLoanDetails = (
  payload: PaginationRequest,
  config: ApiConfig = {}
): Promise<{ data: LoanRecordDetail[]; totalCount: number }> => {
  return axios
    .post<ApiResponse<LoanRecordDetail[]>>(
      `${ApiUrl}loan-advance/get-find`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      }
    )
    .then((response) => {
      const apiResponse = response.data;

      if (apiResponse?.status === 'success') {
        if (apiResponse?.message) {
          showToast('success', apiResponse.message);
        }

        // Return the format DmSearchModal expects
        return {
          data: apiResponse.data || [],
          totalCount: apiResponse.totalCount || 0,
        };
      }

      throw new Error(apiResponse?.error || 'Failed to fetch bank details');
    })
    .catch((error) => {
      console.error('API Error:', error);
      showToast('error', 'Something went wrong while fetching bank details');
      return {
        data: [],
        totalCount: 0,
      };
    });
};
