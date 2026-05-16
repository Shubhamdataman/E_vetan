import { createSlice, PayloadAction } from '@reduxjs/toolkit';
import {
  BankDetailState,
  ModifyReasonMdlDTO,
  AttachmentDTO,
  UpdateBankDataPayload,
} from '../types';

const initialState: BankDetailState = {
  searchKey: '',
  accountName: '',
  accountCode: '',
  sno: '',
  accountNo: '',
  acType: '',
  acTypeCode: '',
  upi: '',
  bankName: '',
  bankBranch: '',
  bankBranchAddress: '',
  swiftCode: '',
  ifscCode: '',
  defaultText: 'Yes',
  defaultTag: '1',
  tempKeyCode: '',
  accountHolderName: '',
  attachmentDTO: {
    fileLink: null,
    fileName: null,
    ruleCode: null,
    isNew: "",
    isDelete: "",
    fileType: null,
    sno: null,
  },
  modifyReasonMdlDTO: {
    keyCode: '',
    keyValue: '',
    mode: '',
    remark: '',
    lstCancelReason: null,
  },

  defaultData: {
    upiImageInfo: {},
  },

  qrImage: {},
  isImagePresent: false,
  manageAttachment: [],
};

const bankDetailSlice = createSlice({
  name: 'bankDetail',
  initialState,
  reducers: {
    // Universal update for any field or nested field
updateBankData: (state, action: PayloadAction<UpdateBankDataPayload>) => {
  const updates = action.payload;

  Object.keys(updates).forEach((key) => {
    const value = updates[key];
    const stateKey = key as keyof BankDetailState;
    
    // console.log('valueRedux', value);
    // console.log('stateKey', stateKey);
    // console.log('Is array?', Array.isArray(value));
    
    if (stateKey in state) {
      // SPECIAL HANDLING FOR ARRAYS
      if (Array.isArray(value)) {
        // Directly set array value
        (state[stateKey] as any) = value;
      }
      // Handle nested objects (like attachmentDTO, modifyReasonMdlDTO)
      else if (
        typeof state[stateKey] === 'object' &&
        state[stateKey] !== null &&
        typeof value === 'object' &&
        value !== null
      ) {
        (state[stateKey] as any) = {
          ...(state[stateKey] as object),
          ...value,
        };
      } else {
        // Handle primitive values and direct replacements
        (state[stateKey] as any) = value;
      }
    }
  });
},

    // Reset to initial state
    resetBankData: () => initialState,

    // Clear all fields
    clearBankData: (state) => {
      Object.keys(state).forEach((key) => {
        const stateKey = key as keyof BankDetailState;

        if (typeof state[stateKey] === 'object' && state[stateKey] !== null) {
          const nestedObj = state[stateKey] as any;
          Object.keys(nestedObj).forEach((subKey) => {
            nestedObj[subKey] = '';
          });
        } else {
          (state[stateKey] as any) = '';
        }
      });
    },

    // Set specific bank data
    setBankData: (state, action: PayloadAction<Partial<BankDetailState>>) => {
      // console.log('setBankData action.payload', action.payload);
      return { ...state, ...action.payload };
    },

    // Update attachment specifically
    updateAttachment: (
      state,
      action: PayloadAction<Partial<AttachmentDTO>>
    ) => {
      state.attachmentDTO = { ...state.attachmentDTO, ...action.payload };
    },

    // Update modify reason specifically
    updateModifyReason: (
      state,
      action: PayloadAction<Partial<ModifyReasonMdlDTO>>
    ) => {
      state.modifyReasonMdlDTO = {
        ...state.modifyReasonMdlDTO,
        ...action.payload,
      };
    },

    updateQrImage: (state, action) => {
      const { fileName, fileSize, fileType, previewUrl, lastModified } =
        action.payload;
      state.qrImage = {
        fileName: fileName || '',
        fileSize: fileSize || 0,
        fileType: fileType || '',
        previewUrl: previewUrl || '',
        lastModified: lastModified || 0,
      };
      // state.isImagePresent = !!previewUrl;
    },

    clearQrImage: (state) => {
      state.qrImage = {
        file: null,
        previewUrl: '',
      };
    },
  },
});

export const {
  updateBankData,
  resetBankData,
  clearBankData,
  setBankData,
  updateAttachment,
  updateModifyReason,
  updateQrImage,
  clearQrImage,
} = bankDetailSlice.actions;

export default bankDetailSlice.reducer;
