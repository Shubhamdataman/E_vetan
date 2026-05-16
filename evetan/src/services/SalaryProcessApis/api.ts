// api.ts
import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

// Base configuration
// const API_BASE_URL = 'http://192.168.6.45:1212/pc/api/salaryProcess';
const API_BASE_URL = `${process.env.NX_API_BASE_URL}pc/api/salaryProcess`;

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
  page?: number;
  size?: number;
  totalCount?: number;
  bop?: boolean;
  eop?: boolean;
}

// Department Types
export interface Department {
  subcode: string;
  departmentName: string;
  manualcode: string;
  shortName: string | null;
}

// Employee Types
export interface Employee {
  subcode: string;
  name: string;
  manualcode: string | null;
  shortName: string | null;
  dateofjoining: string;
}

// Loan Installment Types
export interface LoanInstallment {
  docId: string;
  balanceInstallmentAmt: number;
  currentPayingLoanAmt: number;
  employeecode: string;
  vsno: number;
}

// Salary List Item Types
export interface SalaryListItem {
  docid: string | null;
  v_sno: string | null;
  employeecode: string;
  employeeName: string;
  isstatus: string;
  wdays: string;
  rdays: string;
  mdays: string;
  otMinutes: string;
  lateMinutes: string;
  isDailyBasis: string;
  hdays: string;
  cldays: string;
  sldays: string;
  eldays: string;
  ctodays: string;
  oddays: string;
  mldays: string;
  pldays: string;
  otdays: string;
  latedays: string;
  leavedays: string;
  adays: string;
  pdays: string;
  othours: string;
  otamt: string;
  latehours: string;
  lateamt: string;
  perdaywages: string;
  basicpay: string;
  agp: string;
  basicdamerger: string;
  effectivebasic: string;
  daper: string;
  daamt: string;
  hraamt: string;
  conveyanceallowamt: string;
  medicalallowamt: string;
  educationallowamt: string;
  cityallowamt: string;
  specialallowamt: string;
  dressallowamt: string;
  helperallowamt: string;
  other1allowamt: string;
  other2allowamt: string;
  other3allowamt: string;
  other4allowamt: string;
  other5allowamt: string;
  dedbasicpay: string;
  dedagp: string;
  dedbasicdamerger: string;
  dedeffectivebasic: string;
  deddaamt: string;
  dedhraamt: string;
  dedconveyanceallowamt: string;
  dedmedicalallowamt: string;
  dededucationallowamt: string;
  dedcityallowamt: string;
  dedspecialallowamt: string;
  deddressallowamt: string;
  dedhelperallowamt: string;
  dedother1allowamt: string;
  dedother2allowamt: string;
  dedother3allowamt: string;
  dedother4allowamt: string;
  dedother5allowamt: string;
  totallwpamt: string;
  salarybeforeded: string;
  tdsamt: string;
  other1dedamt: string;
  other2dedamt: string;
  epfbasic: string;
  epsbasic: string;
  vpfbasic: string;
  esiemployeeper: string;
  esiemployeeamt: string;
  esiemployerper: string;
  esiemployeramt: string;
  epfemployeeper: string;
  epfemployeeamt: string;
  epfemployerper: string;
  epfemployeramt: string;
  epsemployerper: string;
  epsemployeramt: string;
  vpfemployeeper: string;
  vpfemployeeamt: string;
  proftaxslabfrom: string | null;
  proftaxslabto: string | null;
  proftaxamt: string | null;
  totaldedamt: string;
  grosssalary: string;
  roundoff: string;
  netsalary: string;
  mastbasicpay: string;
  mastagp: string;
  mastbasicdamerger: string;
  masteffectivebasic: string;
  mastdaper: string;
  mastdaamt: string;
  masthraamt: string;
  mastconveyanceallowamt: string;
  mastmedicalallowamt: string;
  masteducationallowamt: string;
  mastcityallowamt: string;
  mastspecialallowamt: string;
  mastdressallowamt: string;
  masthelperallowamt: string;
  mastother1allowamt: string;
  mastother2allowamt: string;
  mastother3allowamt: string;
  mastother4allowamt: string;
  mastother5allowamt: string;
  mastgrosssalary: string;
  masttdsamt: string;
  mastpfbasic: string;
  mastother1dedamt: string;
  mastother2dedamt: string;
  salarypaymode: string;
  ispf: string;
  isesi: string;
  isapplypflimit: string;
  ispension: string;
  isfixpfbasic: string;
  isgratuity: string;
  isprofessionaltax: string;
  lstloanInstallments: LoanInstallment[];
  monthdate: string | null;
  departmentcode: string | null;
  sdays: string;
  tdays: string;
}

// Salary Header Types
export interface SalaryHeader {
  docid: string | null;
  v_type: string | null;
  v_no: string | null;
  recidprefix: string | null;
  recid: string | null;
  v_date: string;
  departmentcode: string;
  fromdate: string;
  todate: string;
  vdate: string;
  remark: string;
  u_name: string | null;
  preparedby: string | null;
  site_code: string;
  approvedby: string | null;
  wtacode: string | null;
  u_entdt: string | null;
  prepareddt: string | null;
  approvaldatetime: string | null;
  transferdt: string | null;
  u_entdt_latestline: string | null;
  v_prefix: string | null;
  preparedbyip: string | null;
  salaryList: SalaryListItem[];
  modifyReasonMdlDTO: ModifyReasonMdlDTO | null;
  preparedInfo: string | null;
  modifiedInfo: string | null;
}

// Create Salary Request Types
export interface CreateSalaryRequest {
  departmentcode: string;
  fromdate: string;
  todate: string;
  remark: string;
  vdate: string;
}

export interface CreateSalaryForEmployeeRequest extends CreateSalaryRequest {
  empCode: string;
}

// Find Record Types
export interface FindRecord {
  docid: number;
  v_type: number;
  v_no: number;
  recidprefix: string;
  recid: string;
  v_date: string;
  departmentcode: number;
  fromdate: string;
  todate: string;
  remark: string;
  u_name: string | null;
  preparedby: string;
  site_code: number;
  approvedby: string;
  wtacode: number;
  u_entdt: string | null;
  prepareddt: string;
  approvaldatetime: string;
  transferdt: string | null;
  u_entdt_latestline: string | null;
  v_prefix: number;
  preparedbyip: string | null;
}

// Modify Reason DTO
export interface ModifyReasonMdlDTO {
  keyCode?: string;
  keyValue?: string;
  mode?: string;
  remark?: string;
  lstCancelReason?: any | null;
}

// Modify Reason Option
export interface ModifyReasonOption {
  name: string;
  code: string;
}

// Modify Reason Detail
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
}

// Other Allow Caption
export interface OtherAllowCaption {
  hr_other1allowcaption: string;
  hr_other2allowcaption: string;
  hr_other3allowcaption: string;
  hr_other4allowcaption: string;
  hr_other5allowcaption: string;
}

// export interface OtherAllowCaption

// Other Deduction Caption
export interface OtherDeductionCaption {
  hr_other1dedcaption: string;
  hr_other2dedcaption: string;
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
    return returnOnlyData ? response.data : response.data.data;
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

/**
 * Get all departments
 * Method: GET
 * URI: http://localhost:1212/umm/api/salaryProcess/getdepartments
 */
export const getDepartments = (
  config: ApiConfig = {}
): Promise<Department[] | ApiResponse<Department[]> | null> => {
  return handleRequest<Department[]>(
    axios.get(`${API_BASE_URL}/getdepartments`, {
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
 * Get all employees
 * Method: GET
 * URI: http://localhost:1212/umm/api/salaryProcess/getemployees
 */
export const getEmployees = (
  config: ApiConfig = {},
  queryParams: string,
  payload: PaginatedRequest
): Promise<Employee[] | ApiResponse<Employee[]> | null> => {
  return handleRequest<Employee[]>(
    axios.post(
      `${API_BASE_URL}/getemployees?departmentCode=${queryParams}`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
        ...config,
      }
    ),
    false
  );
};

/**
 * Create salary for a specific employee
 * Method: POST
 * URI: http://localhost:1212/umm/api/salaryProcess/createSalaryForEmployee?empCode={empCode}
 */
export const createSalaryForEmployee = (
  empCode: string,
  payload: CreateSalaryRequest,
  config: ApiConfig = {}
): Promise<SalaryHeader | ApiResponse<SalaryHeader> | null> => {
  return handleRequest<SalaryHeader>(
    axios.post(
      `${API_BASE_URL}/createSalaryForEmployee?empCode=${empCode}`,
      payload,
      {
        headers: {
          'Content-Type': 'application/json',
          ...config.headers,
        },
        ...config,
      } as AxiosRequestConfig
    ),
    true
  );
};

/**
 * Create salary for all employees in a department
 * Method: POST
 * URI: http://localhost:1212/umm/api/salaryProcess/createSalaryForAll
 */
export const createSalaryForAll = (
  payload: CreateSalaryRequest,
  config: ApiConfig = {}
): Promise<SalaryHeader | ApiResponse<SalaryHeader> | null> => {
  return handleRequest<SalaryHeader>(
    axios.post(`${API_BASE_URL}/createSalaryForAll`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

/**
 * Save salary record
 * Method: POST
 * URI: http://localhost:1212/umm/api/salaryProcess/saveRecord
 */
export const saveRecord = (
  payload: SalaryHeader,
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.post(`${API_BASE_URL}/saveRecord`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

/**
 * Find salary records
 * Method: POST
 * URI: http://localhost:1212/umm/api/salaryProcess/find
 */
export const findRecords = (
  payload: object | PaginatedRequest,
  config: ApiConfig = {}
): Promise<FindRecord[] | ApiResponse<FindRecord[]> | null> => {
  return handleRequest<FindRecord[]>(
    axios.post(`${API_BASE_URL}/find`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

/**
 * Get move record by docid
 * Method: POST
 * URI: http://localhost:1212/umm/api/salaryProcess/moveRec?docid={docId}
 */
export const moveRec = (
  docId: string,
  config: ApiConfig = {}
): Promise<SalaryHeader | ApiResponse<SalaryHeader> | null> => {
  return handleRequest<SalaryHeader>(
    axios.post(`${API_BASE_URL}/moveRec?docid=${docId}`, {}, {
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
 * Delete salary record
 * Method: POST
 * URI: http://localhost:1212/umm/api/salaryProcess/deleteRecord?docid={docId}
 */
export const deleteRecord = (
  docId: string,
  payload: ModifyReasonMdlDTO = {},
  config: ApiConfig = {}
): Promise<string | ApiResponse<string> | null> => {
  return handleRequest<string>(
    axios.post(`${API_BASE_URL}/deleteRecord?docid=${docId}`, payload, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

/**
 * Get other allowance captions
 * Method: GET
 * URI: http://localhost:1212/umm/api/salaryProcess/getotherallowcaption
 */
export const getOtherAllowCaption = (
  config: ApiConfig = {}
): Promise<OtherAllowCaption[] | ApiResponse<OtherAllowCaption[]> | null> => {
  return handleRequest<OtherAllowCaption[]>(
    axios.get(`${API_BASE_URL}/getotherallowcaption`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

/**
 * Get other deduction captions
 * Method: GET
 * URI: http://localhost:1212/umm/api/salaryProcess/getotherdeductioncaption
 */
export const getOtherDeductionCaption = (
  config: ApiConfig = {}
): Promise<
  OtherDeductionCaption[] | ApiResponse<OtherDeductionCaption[]> | null
> => {
  return handleRequest<OtherDeductionCaption[]>(
    axios.get(`${API_BASE_URL}/getotherdeductioncaption`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

/**
 * Get modify reasons
 * Method: GET
 * URI: http://localhost:1212/umm/api/salaryProcess/getModifyReason
 */
export const getModifyReason = (
  config: ApiConfig = {}
): Promise<ModifyReasonOption[] | ApiResponse<ModifyReasonOption[]> | null> => {
  return handleRequest<ModifyReasonOption[]>(
    axios.get(`${API_BASE_URL}/getModifyReason`, {
      headers: {
        'Content-Type': 'application/json',
        ...config.headers,
      },
      ...config,
    } as AxiosRequestConfig),
    true
  );
};

/**
 * Get modify reason details by code
 * Method: GET
 * URI: http://localhost:1212/umm/api/salaryProcess/getModifyReasonDetails?code={code}
 */
export const getModifyReasonDetails = (
  code: string,
  config: ApiConfig = {}
): Promise<ModifyReasonDetail[] | ApiResponse<ModifyReasonDetail[]> | null> => {
  return handleRequest<ModifyReasonDetail[]>(
    axios.get(`${API_BASE_URL}/getModifyReasonDetails`, {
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
