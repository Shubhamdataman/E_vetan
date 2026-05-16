// ---------- Base Types ----------
export interface EmployeeDetail {
  manualCode: string;
  employeeName: string;
  departmentCode: string;
  departmentName: string;
  employeeCode: string;
}

export interface LoanType {
  name: string;
  code: string;
}

export interface LoanInstallmentDto {
  docId: string | null;
  vsno: string;
  installmentAmt: string;
  receiveAmt: string;
  isStatus: string;
  installmentDate: string;
}

export interface ModifyReason {
  name: string;
  code: string;
}

export interface LoanAdvanceFormData {
  docId?: string | null;
  vType?: string | null | undefined;
  vno?: string | null;
  recIdPrefix?: string | null;
  recId?: string | null;
  vPrefix?: string | null;
  vDate?: string;
  employeeCode?: string;
  departmentCode?: string;
  departmentName?: string;
  remark?: string;
  totalInstallments?: string;
  dueDate?: string;
  installmentAmt?: string;
  loanAmount?: string;
  isOpening?: string;
  uEntDt?: string | null;
  uName?: string | null;
  preparedBy?: string | null;
  preparedDt?: string | null;
  site_Code?: string | null;
  approvedBy?: string | null;
  approvalDateTime?: string | null;
  wtaCode?: string | null;
  transferDt?: string | null;
  u_EntDt_LatestLine?: string;
  preparedByIP?: string | null;
  loanInstallmentDtoList?: LoanInstallmentDto[];
  modifyReasonMdlDTO?: {
    keyCode: string;
    keyValue: string;
    mode: string;
    remark: string;
    lstCancelReason: any | null;
  } | null;
}

// ---------- State Interface ----------
export interface LoanAdvanceState {
  // Form Data
  formData: LoanAdvanceFormData;
  
  // Selection Data
  selectedEmployee: EmployeeDetail | null;
  
  // Master Data (populated by app)
  loanTypes: LoanType[];
  modifyReasons: ModifyReason[];
  
  // Search Results
  employeeSearchResults: EmployeeDetail[];
  
  // UI State
  mode: 'Browse' | 'Add' | 'Edit';
  isLoading: boolean;
  error: string | null;
  totalEmployees: number;
}