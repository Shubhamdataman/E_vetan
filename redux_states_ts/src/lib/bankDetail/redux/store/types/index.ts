export interface AttachmentDTO {
  fileLink?: string | null;
  fileName?: string | null;
  ruleCode?: string | null;
  isNew?: number | string | null;
  isDelete?: number | string | null;
  fileType?: string | null;
  sno?: string | null;
  previousFileLink?: string | null;
}

export interface ModifyReasonMdlDTO {
  keyCode?: string | null;
  keyValue?: string | null;
  mode?: string | null;
  remark?: string | null;
  lstCancelReason?: any[] | null;
}

export interface AttachmentRule {
  ruleCode: string;
  description: string;
  fileType: string;
  filters: string;
  size: string;
}

export interface BankDetailState {
  searchKey: string | null;
  accountName: string | null;
  accountCode: string | null;
  sno: string | null;
  accountNo: string | null;
  acType: string | null;
  acTypeCode: string | null;
  upi: string | null;
  bankName: string | null;
  bankBranch: string | null;
  bankBranchAddress: string | null;
  swiftCode: string | null;
  ifscCode: string | null;
  defaultText: string | null;
  defaultTag: string | null;
  tempKeyCode: string | null;
  accountHolderName: string | null;
  attachmentDTO: AttachmentDTO;
  modifyReasonMdlDTO: ModifyReasonMdlDTO | null;
  defaultData: {
    upiImageInfo: { [key: string]: any };
  };
  qrImage: { [key: string]: any };
  isImagePresent: boolean;
  manageAttachment: AttachmentRule[];
}

export interface UpdateBankDataPayload {
  [key: string]: any;
}

