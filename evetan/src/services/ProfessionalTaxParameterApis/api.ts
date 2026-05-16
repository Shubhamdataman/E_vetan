import axios, { AxiosResponse, AxiosRequestConfig } from 'axios';
import { showToast } from '@dataman-erp/shared-ts';

const ApiUrl = `${process.env.NX_API_BASE_URL}umm/api/`;

const PROFESSIONAL_TAX_BASE = `${ApiUrl}professionalTax`;

// ================ Type Definitions ================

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

export interface Gender {
  code: string;
  name: string;
  shortName: string;
}

export interface State {
  code: string;
  name: string;
  numericcode: string;
  textcode: string;
}

export interface ProfessionalTaxSlab {
  v_Sno?: string;
  fromSalary: string;
  toSalary: string;
  tax: string;
}

export interface ModifyReason {
  reasonCode: string;
  reasonDescription: string;
}

export interface ProfessionalTaxRecord {
  stateCode?: string;
  stateName: string;
  v_Sno?: string | null;
  genderCode?: string;
  genderName: string;
  preparedBy: string | null;
  preparedDt: string | null;
  u_Name?: string | null;
  u_Entdt?: string | null;
  preparedInfo?: string | null;
  modifiedInfo?: string | null;
  modifyReasonMdlDTO?: ModifyReason | null;
  grdProfessionalTax_MdlList: ProfessionalTaxSlab[] | [];
}

export interface ProfessionalTaxFindResponse {
  statecode: number;
  statename: string;
  gendercode: number;
  gendername: string;
  uniquekey: string;
}

export interface ApiResponse<T> {
  status: string;
  data: T;
  error: string | null;
  info: string | null;
  page?: number | null;
  size?: number | null;
  totalCount?: number | null;
  bop?: any | null;
  eop?: any | null;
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

export interface ModifyReasonOption {
  name: string;
  code: string;
}

export interface ModifyReasonMdlDTO {
  keyCode: string;
  keyValue: string;
  mode: string;
  remark: string;
  lstCancelReason?: string[] | null | any;
}

// ================ API Service Functions ================

/**
 * Generic function to handle API requests
 */
const handleRequest = async <T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
  returnFull = false
): Promise<T | null> => {
  try {
    const response = await request;
    const apiResponse = response.data;

    if (apiResponse?.status === 'success') {
      if (apiResponse?.info) {
        showToast('success', apiResponse.info);
      }
      return apiResponse.data;
    } else {
      if (apiResponse?.error) {
        showToast('error', apiResponse.error);
      }
      return null;
    }
  } catch (error) {
    console.error('Professional Tax API Error:', error);
    showToast('error', 'Something went wrong while making the API request');
    return null;
  }
};

/**
 * 1. Get all genders
 */
export const getGenders = async (
  config?: AxiosRequestConfig
): Promise<Gender[] | null> => {
  return handleRequest<Gender[]>(
    axios.get<ApiResponse<Gender[]>>(`${PROFESSIONAL_TAX_BASE}/getgender`, {
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      ...config,
    })
  );
};

/**
 * 2. Get all states
 */
export const getStates = async (
  config?: AxiosRequestConfig
): Promise<State[] | null> => {
  return handleRequest<State[]>(
    axios.get<ApiResponse<State[]>>(`${PROFESSIONAL_TAX_BASE}/getstate`, {
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      ...config,
    })
  );
};

/**
 * 3. Save Professional Tax Record
 */
export const saveProfessionalTaxRecord = async (
  record: ProfessionalTaxRecord,
  config?: AxiosRequestConfig
): Promise<null> => {
  return handleRequest<null>(
    axios.post<ApiResponse<null>>(
      `${PROFESSIONAL_TAX_BASE}/saveRecord`,
      record,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config?.headers,
        },
        ...config,
      }
    )
  );
};

/**
 * 4. Find all Professional Tax records
 */
export const findProfessionalTaxRecords = async (
  config?: AxiosRequestConfig
): Promise<ProfessionalTaxFindResponse[] | null> => {
  return handleRequest<ProfessionalTaxFindResponse[]>(
    axios.post<ApiResponse<ProfessionalTaxFindResponse[]>>(
      `${PROFESSIONAL_TAX_BASE}/find`,
      {},
      {
        headers: {
          'Content-Type': 'application/json',
          ...config?.headers,
        },
        ...config,
      }
    )
  );
};

/**
 * 5. Move record - Get complete record details by unique key
 */
export const moveProfessionalTaxRecord = async (
  uniqueKey: string,
  config?: AxiosRequestConfig
): Promise<ProfessionalTaxRecord | null> => {
  return handleRequest<ProfessionalTaxRecord>(
    axios.get<ApiResponse<ProfessionalTaxRecord>>(
      `${PROFESSIONAL_TAX_BASE}/moveRec`,
      {
        params: { uniquekey: uniqueKey },
        headers: {
          'Content-Type': 'application/json',
          ...config?.headers,
        },
        ...config,
      }
    )
  );
};

/**
 * 6. Delete record by unique key
 */
// export const deleteProfessionalTaxRecord = async (
//   uniqueKey: string,
//   payload?: ModifyReasonMdlDTO,
//   config?: AxiosRequestConfig
// ): Promise<string | null> => {
//   return handleRequest<string>(
//     axios.delete<ApiResponse<string>>(`${PROFESSIONAL_TAX_BASE}/deleteRecord`, {
//       params: { uniquekey: uniqueKey },
//       data: payload,
//       headers: {
//         'Content-Type': 'application/json',
//         ...config?.headers,
//       },
//       ...config,
//     })
//   );
// };
export const deleteProfessionalTaxRecord = async (
  uniqueKey: string,
  payload?: ModifyReasonMdlDTO,
  config?: AxiosRequestConfig
): Promise<ApiResponse<string> | null> => {
  return handleRequestWithFull<string>(
    axios.delete<ApiResponse<string>>(`${PROFESSIONAL_TAX_BASE}/deleteRecord`, {
      params: { uniquekey: uniqueKey },
      data: payload,
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
      ...config,
    }),
    true
  ) as Promise<ApiResponse<string> | null>;
};
// http://192.168.6.45:1212/umm/api/professionalTax/getModifyReason

// 7. Get Modify Reasons
export const getModifyReasons = (
  config?: AxiosRequestConfig
): Promise<ModifyReasonOption[] | ApiResponse<ModifyReasonOption[]> | null> => {
  return handleRequest<ModifyReasonOption[]>(
    axios.get(`${ApiUrl}professionalTax/getModifyReason`, {
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

// 8. Get Modify Reason Details
export const getModifyHistoryApi = (
  code: string,
  config?: AxiosRequestConfig
) => {
  return handleRequest(
    axios.get(`${ApiUrl}professionalTax/getModifyReasonDetails`, {
      params: { code },
      headers: {
        'Content-Type': 'application/json',
        ...config?.headers,
      },
    } as AxiosRequestConfig),
    false
  );
};

// ================ Version with returnFull Support ================

/**
 * Alternative handleRequest function with returnFull support
 * Use this if you need to access the full ApiResponse object
 */
const handleRequestWithFull = async <T>(
  request: Promise<AxiosResponse<ApiResponse<T>>>,
  returnFull = false
): Promise<T | ApiResponse<T> | null> => {
  try {
    const response = await request;
    const apiResponse = response.data;

    if (apiResponse?.status === 'success') {
      if (apiResponse?.info) {
        showToast('success', apiResponse.info);
      }
      return returnFull ? apiResponse : apiResponse.data;
    } else {
      if (apiResponse?.error) {
        showToast('error', apiResponse.error);
      }
      return null;
    }
  } catch (error) {
    console.error('Professional Tax API Error:', error);
    showToast('error', 'Something went wrong while making the API request');
    return null;
  }
};

/**
 * Save record with full response
 */
export const saveProfessionalTaxRecordWithFull = async (
  record: ProfessionalTaxRecord,
  config?: AxiosRequestConfig
): Promise<ApiResponse<null> | null> => {
  return handleRequestWithFull<null>(
    axios.post<ApiResponse<null>>(
      `${PROFESSIONAL_TAX_BASE}/saveRecord`,
      record,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config?.headers,
        },
        ...config,
      }
    ),
    true
  ) as Promise<ApiResponse<null> | null>;
};

/**
 * Find records with full response
 */
export const findProfessionalTaxRecordsWithFull = async (
  payload: PaginatedRequest,
  config?: AxiosRequestConfig
): Promise<ApiResponse<ProfessionalTaxFindResponse[]> | null> => {
  return handleRequestWithFull<ProfessionalTaxFindResponse[]>(
    axios.post<ApiResponse<ProfessionalTaxFindResponse[]>>(
      `${PROFESSIONAL_TAX_BASE}/find`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config?.headers,
        },
        ...config,
      }
    ),
    true
  ) as Promise<ApiResponse<ProfessionalTaxFindResponse[]> | null>;
};
