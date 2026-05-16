// types.ts

export interface EmployeeDetail {
  manualCode: string;
  employeeName: string;
  departmentCode: string;
  departmentName: string;
  employeeCode: string;
}
export interface ModifyReasonMdlDTO {
  keyCode: string;
  keyValue: string;
  mode: string;
  remark: string;
  lstCancelReason: any | null;
}

export interface SalaryAdvanceCollectionFormData {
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
  bankName: string;
  paymentModeCode: string;
  paymentModeName: string;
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
  modifyReasonMdlDTO: ModifyReasonMdlDTO | null;
}

export interface SalaryAdvanceCollectionState {
  formData: SalaryAdvanceCollectionFormData;
  selectedEmployee: EmployeeDetail | null;
  employeeSearchResults: EmployeeDetail[];
  isLoading: boolean;
  error: string | null;
  totalEmployees: number;
}

export interface ModifyReason {
  name: string;
  code: string;
}