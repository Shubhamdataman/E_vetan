import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';
import { showToast } from '@dataman-erp/shared-ts';

const ApiUrl = `${process.env.NX_API_BASE_URL}emc/api/`;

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
  message?: string; // Add this line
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

export interface AttachmentDTO {
  fileLink?: string;
  fileName?: string | null;
  ruleCode: string;
  isNew?: number | string | null;
  isDelete?: number | string | null;
  fileType?: string | null;
  sno?: string;
  // previousFileLink?: string | null;
}

export interface ModifyReasonMdlDTO {
  keyCode: string;
  keyValue: string;
  mode: string;
  remark: string;
  lstCancelReason?: string[] | null;
}

export interface BankDetailSaveRequest {
  searchKey?: string | null;
  accountName: string;
  accountCode: string;
  sno: string;
  accountNo: string;
  acType?: string | null;
  acTypeCode?: string | null;
  upi: string;
  bankName: string;
  bankBranch: string;
  bankBranchAddress: string;
  swiftCode: string;
  ifscCode?: string;
  defaultText: string;
  defaultTag: string;
  tempKeyCode?: string;
  accountHolderName: string;
  attachmentDTO?: AttachmentDTO;
  modifyReasonMdlDTO?: ModifyReasonMdlDTO | null;
}

export interface BankDetailRecord {
  subCode: string;
  accountName: string;
  bankName: string;
  acTypeCode: string;
  acType: string;
  upi: string;
  accountNo: string;
  branch: string;
  swiftCode: string;
  isDefault: string;
  ifscCode: string;
  branchAddress: string;
  sno: string;
  attachmentDTO?: AttachmentDTO;
  searchKey: string;
}

export interface MoveRecResponse {
  subCode: string;
  searchKey: string | null;
  accountName: string;
  accountCode: string;
  sno: string;
  accountNo: string;
  acType: string;
  acTypeCode: string;
  upi: string;
  bankName: string;
  bankBranch: string;
  bankBranchAddress: string;
  swiftCode: string;
  ifscCode: string;
  defaultText: string;
  defaultTag: string;
  tempKeyCode: null;
  accountHolderName: string;
  attachmentDTO: AttachmentDTO;
  modifyReasonMdlDTO: null;
}

export interface BankDetailSearchResponse {
  status: string;
  data: BankDetailRecord[];
  error: string | null;
  info: string | null;
  page: number;
  size: number;
  totalCount: number;
  bop: boolean;
  eop: boolean;
  message?: string;
}

export interface BankDetailResponse {
  searchKey?: string | null;
  accountName: string;
  accountCode: string;
  sno: string;
  accountNo: string;
  acType?: string | null;
  acTypeCode?: string | null;
  upi: string;
  bankName: string;
  bankBranch: string;
  bankBranchAddress: string;
  swiftCode: string;
  defaultText: string;
  defaultTag: string;
  tempKeyCode?: string | null;
  accountHolderName: string;
  attachmentDTO?: AttachmentDTO;
  modifyReasonMdlDTO?: ModifyReasonMdlDTO | null;
  ifsccode?: string;
}

export interface LinkAccountRecord {
  accountCode: string;
  name: string;
  city: string;
  manualCode: string;
  displayName: string;
  code?: string;
}

export interface AcTypeRecord {
  name: string;
  code: string;
}

export interface DefaultValueRecord {
  ruleCode: string;
  description: string;
  fileType: string;
  filters: string;
  size: string;
}

export interface AttachmentRecord {
  fileLink: string;
  docId: string;
  sno: string;
  ruleCode: string;
  fileType: string;
  fileName: string;
  fileSize: string;
  remarks: string;
  tempDocId: string | null;
  sessionId: string | null;
  u_Name: string | null;
  u_EntDt: string | null;
  transferDt: string | null;
}

export interface AttachmentRule {
  ruleCode: string;
  description: string;
  fileType: string;
  filters: string;
  size: string;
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

// For saveBankDetail, use string as T (not ApiResponse<string>)
export const saveBankDetail = (
  payload: BankDetailSaveRequest,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.post(`${ApiUrl}bank-detail/save`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    true
  );
};

export const getAllBankDetails = (
  payload: PaginationRequest,
  config: ApiConfig = {}
): Promise<{ data: BankDetailRecord[]; totalCount: number }> => {
  return axios
    .post<ApiResponse<BankDetailRecord[]>>(
      `${ApiUrl}bank-detail/get-find`,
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

// Move Record Bank Detail
export const moveRecBankDetail = (
  code: string,
  config: ApiConfig = {}
): Promise<BankDetailResponse | ApiResponse<BankDetailResponse> | null> => {
  return handleRequest<BankDetailResponse>(
    axios.get(`${ApiUrl}bank-detail/get-move-rec`, {
      params: { code },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

// Get Link Account with pagination
export const getLinkAccount = (
  payload: PaginationRequest,
  config: ApiConfig = {}
): Promise<LinkAccountRecord[] | ApiResponse<LinkAccountRecord[]> | null> => {
  return handleRequest<LinkAccountRecord[]>(
    axios.post(`${ApiUrl}bank-detail/get-link-account`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    true
  );
};

// Get Account Types
export const getAcType = (
  config: ApiConfig = {}
): Promise<AcTypeRecord[] | ApiResponse<AcTypeRecord[]> | null> => {
  return handleRequest<AcTypeRecord[]>(
    axios.get(`${ApiUrl}bank-detail/get-getAcType`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    true
  );
};

// Get Default Values
export const getDefaultValue = (
  config: ApiConfig = {}
): Promise<DefaultValueRecord[] | ApiResponse<DefaultValueRecord[]> | null> => {
  return handleRequest<DefaultValueRecord[]>(
    axios.get(`${ApiUrl}bank-detail/get-getDefaultValue`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

// Get Default Value by Rule Code
export const getDefaultValueByRuleCode = (
  ruleCode: string,
  config: ApiConfig = {}
): Promise<DefaultValueRecord[] | ApiResponse<DefaultValueRecord[]> | null> => {
  return handleRequest<DefaultValueRecord[]>(
    axios.get(`${ApiUrl}bank-detail/get-getDefaultValue-by-ruleCode`, {
      params: { ruleCode },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

// Save Uploaded Attachment
export const saveUploadedAttachment = (
  formData: FormData,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.post(`${ApiUrl}bank-detail/save-uploaded-attachment`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    true
  );
};

// Get All Attachments
export const getAllAttachments = (
  subCode: string,
  ruleCode: string,
  sno: string,
  config: ApiConfig = {}
): Promise<AttachmentRecord[] | ApiResponse<AttachmentRecord[]> | null> => {
  return handleRequest<AttachmentRecord[]>(
    axios.get(`${ApiUrl}bank-detail/get-all-attachments`, {
      params: { subCode, ruleCode, sno },
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

// Delete Bank Detail
export const deleteBankDetail = (
  code: string,
  payload: ModifyReasonMdlDTO,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.delete(`${ApiUrl}bank-detail/delete-record`, {
      params: { code },
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

// Get Navigator
export const getNavigator = (
  config: ApiConfig = {}
): Promise<string[] | ApiResponse<string[]> | null> => {
  return handleRequest<string[]>(
    axios.get(`${ApiUrl}bank-detail/get-navigator`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    true
  );
};

// Utility function to create FormData for attachment upload
export const createAttachmentFormData = (
  file: File,
  fileType: string,
  remark: string,
  sno: string,
  ruleCode: string,
  subCode: string
): FormData => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('fileType', fileType);
  formData.append('remark', remark);
  formData.append('sno', sno);
  formData.append('ruleCode', ruleCode);
  formData.append('subCode', subCode);
  return formData;
};

// Get Modify Reason History
export const getModifyHistoryApi = (code: string, config: ApiConfig = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}bank-detail/get-modify-reason-details`, {
      params: { code }, // Pass code as query parameter
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true // Usually return data only, not full response
  );
};
// Get Modify Reason Options
export const getModifyReason = (config: ApiConfig = {}) => {
  return handleRequest(
    axios.get(`${ApiUrl}bank-detail/get-modify-reason`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    }),
    true // Usually return data only
  );
};

// In your api.ts file, add this function:
export const deleteAttachment = (
  params: { fileLink: string; ruleCode: string },
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.delete(`${ApiUrl}delete-employee-attachment`, {
      params,
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
    } as AxiosRequestConfig),
    true
  );
};

export const giveRemark = (
  params: { fileLink: string; remark: string },
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.put(
      `${ApiUrl}update-attachment-remark`,
      null, // Empty body
      {
        params: params, // Send as query parameters
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
      } as AxiosRequestConfig
    ),
    true
  );
};
