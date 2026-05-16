// ─────────────────────────────────────────────────────────────────────────────
// State Shape
// ─────────────────────────────────────────────────────────────────────────────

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

// Other Deduction Caption
export interface OtherDeductionCaption {
  hr_other1dedcaption: string;
  hr_other2dedcaption: string;
}

export interface SalaryProcessFormData extends SalaryHeader {
  // UI-only additions (not in SalaryHeader but needed for the form)
  departmentName: string;
  vdate: string; // alias for v_date (for DatePicker binding)
  fromdate: string; // alias for fromdate (for DatePicker binding)
  todate: string; // alias for todate (for DatePicker binding)
}

export interface SalaryProcessState {
  formData: SalaryProcessFormData;
  selectedEmployee: Employee | null;
  selectedDepartment: Department | null;
  departments: Department[];
  employees: Employee[];
  isLoading: boolean;
  error: string | null;
}