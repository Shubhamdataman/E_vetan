import React, { useCallback, useEffect, useRef, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { useLocation } from 'react-router-dom';
import {
  Container,
  CssBaseline,
  Grid,
  Paper,
  ThemeProvider,
  Typography,
  Button,
  Box,
  FormControlLabel,
  RadioGroup,
  Radio,
  Alert,
  CircularProgress,
} from '@mui/material';
import {
  DmTopBar,
  DmTextfield,
  DmBox,
  DmImageUpload,
  DmAutocomplete,
  DmMultiHelp,
  DmAutosizeTextarea,
  useAuthContext,
  DmConfirmationModal,
  ModifyReason,
  showToast,
  DmSearchModal,
  DmManageAttachment,
  findMenuItem,
  Loader,
} from '@dataman-erp/shared-ts';
import {
  bankDetailManageAttachmentRuleCode,
  MODES,
  ModeType,
} from '../../../components/ENUMS-TS';
import { theme } from '../../../components/utils-ts/common';
import {
  resetBankData,
  updateBankData,
  setBankData,
  RootState,
  updateQrImage,
  clearQrImage,
} from '@dataman-erp/redux_states_ts';
//done
import {
  saveBankDetail,
  getAllBankDetails,
  moveRecBankDetail,
  getLinkAccount,
  getAcType,
  getDefaultValue,
  getDefaultValueByRuleCode,
  saveUploadedAttachment,
  getAllAttachments,
  deleteBankDetail,
  getNavigator,
  createAttachmentFormData,
  BankDetailSaveRequest,
  PaginationRequest,
  LinkAccountRecord,
  AcTypeRecord,
  BankDetailRecord,
  ApiResponse,
  AttachmentDTO,
  ModifyReasonMdlDTO,
  MoveRecResponse,
  getModifyHistoryApi,
  getModifyReason,
  AttachmentRule,
  deleteAttachment,
  giveRemark,
} from '../../../services/BankAccountDetails/api';
import { yesNoOptions, YesNoOption } from '../../../components/utils-ts/common';
import {
  uploadImage,
  viewImage,
} from '../../../services/employeeMasterApis/api';
import { useDmContext } from '@dataman-erp/shared';

interface LinkAccountRecordForMultiHelp {
  code: string; // Required by DmMultiHelp
  name: string;
  city: string;
  manualCode: string;
  displayName: string;
  accountCode: string; // Original property
}

interface ApiResponseModifyReason {
  data?: Array<{
    modifyReason?: string;
    remark?: string;
    mode?: string;
    dateTime?: string;
    userName?: string;
    siteSName?: string;
  }>;
}

interface ModifyHistoryItem {
  id: string;
  reason: string;
  remark: string;
  mode: string;
  dateTime: string;
  userName: string;
  accountUnit: string;
}

interface ModifyReasonItem {
  name: string;
  code: string;
}

interface ApiResponseModifyReasons {
  data?: ModifyReasonItem[];
}

const BankAccountDetail = () => {
  const { userMenu } = useDmContext();
  const location = useLocation();
  const pathName = location?.pathname;
  const permissionObj = findMenuItem(userMenu, pathName);
  const topBarPermission = permissionObj?.permission;
  const [isExternalAdd, setIsExternalAdd] = useState<boolean>(false);

  const linkAccountSearchRef = useRef('');


  // Extract data from location state
  const { action, id, name, row } = location.state || {};
  const { token } = useAuthContext();
  const config = {
    headers: {
      Authorization: token || '',
    },
  };
  const dispatch = useDispatch();
  const [mode, setMode] = useState<ModeType>(MODES.BROWSE); // This will be 'Browse'
  const [selectedRow, setSelectedRow] = useState<string>('');
  const [historyLoading, setHistoryLoading] = useState<boolean>(false);
  // const bankData = useSelector(
  //   (state: RootState) => state.bankDetail.bankDetail
  // );
  const bankData = useSelector((state: RootState) => state.bankDetail);

  const isDisabled = mode === MODES.BROWSE;
  const [modifyModal, setModifyModal] = useState<boolean>(false);
  const [openCloseModal, setOpenCloseModal] = useState<boolean>(false);
  const [content, setContent] = useState<string>('');

  const [manageAttachmentOpen, setManageAttachmentOpen] =
    useState<boolean>(false);
  const [attachmentRules, setAttachmentRules] = useState<AttachmentRule[]>([]);

  const [formData, setFormData] = useState<BankDetailSaveRequest>({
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
    accountHolderName: '',
    searchKey: null,
    tempKeyCode: undefined,
    attachmentDTO: undefined,
    modifyReasonMdlDTO: {
      keyCode: '',
      keyValue: '',
      mode: '',
      remark: '',
      lstCancelReason: null,
    },
  });
  const resetFormData = () => {
    setFormData({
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
      accountHolderName: '',
      searchKey: null,
      tempKeyCode: undefined,
      attachmentDTO: undefined,
      modifyReasonMdlDTO: {
        keyCode: '',
        keyValue: '',
        mode: '',
        remark: '',
        lstCancelReason: null,
      },
    });
  };
  const hasData = Boolean(formData && formData.searchKey);

  // const [linkAccountSearch, setLinkAccountSearch] = useState<string>(
  //   formData.accountHolderName || ''
  // );
  const [linkAccountRows, setLinkAccountRows] = useState<
    LinkAccountRecordForMultiHelp[]
  >([]);
  const [acTypeOptions, setAcTypeOptions] = useState<AcTypeRecord[]>([]);
  const [defaultOptions, setDefaultOptions] =
    useState<YesNoOption[]>(yesNoOptions);
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [attachments, setAttachments] = useState<any[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string>('');
  const [success, setSuccess] = useState<string>('');
  const [isSearchModalOpen, setIsSearchModalOpen] = useState<boolean>(false);
  const [modifyHistory, setModifyHistory] = useState<ModifyHistoryItem[]>([]);
  const [modifyReasons, setModifyReasons] = useState<ModifyReasonItem[]>([]);
  const [validationErrors, setValidationErrors] = useState<
    Record<string, string>
  >({});
  const { ruleCode, description, fileType, filters, size } =
    bankData.defaultData.upiImageInfo || {};
  //    {
  //     "ruleCode": "UPIQR",
  //     "description": "Bank Account UPI QR",
  //     "fileType": "Snapshot",
  //     "filters": "jpg,bmp,gif,jpeg",
  //     "size": "5120"
  // }

  const searchColumns = [
    { field: 'accountName', headerName: 'Link With A/C', flex: 1 },
    { field: 'accountNo', headerName: 'Account No.', flex: 1 },
    { field: 'acType', headerName: 'A/C Type', flex: 1 },
    { field: 'bankName', headerName: 'Bank', flex: 1 },
    { field: 'branch', headerName: 'Branch', flex: 1 },
    { field: 'branchAddress', headerName: 'Bank Address', flex: 1 },
    { field: 'upi', headerName: 'UPI', flex: 1 },
    { field: 'swiftCode', headerName: 'Swift No.', flex: 1 },
    { field: 'ifscCode', headerName: 'IFSC Code', flex: 1 },
  ];

  // useEffect(() => {
  //   if (manageAttachmentOpen) {
  //     console.log('bankdat', bankData);
  //   }
  // }, [manageAttachmentOpen]);

  // Add this useEffect after other useEffect hooks
  useEffect(() => {
    // console.log('Location state:', location.state);

    if (action === 'add' && id && name) {
      // Set to ADD mode
      setMode(MODES.ADD);
      setIsExternalAdd(true);

      // Pre-fill the link account data
      setFormData((prev) => ({
        ...prev,
        accountName: name,
        accountCode: id.toString(),
      }));

      // Update Redux store
      dispatch(
        updateBankData({
          accountName: name,
          accountCode: id.toString(),
        })
      );

      // Fetch account types for the form
      fetchAccountTypes();
      getRuleCodeDefault();

      // Show success message
      showToast('info', `Adding bank account for: ${name}`);
    }
    if (action === 'edit' && row) {
      // console.log('ediiii');
      moveRec(row);
    }
  }, [location.state]); // Run only when location state changes

  // Initialize form with existing data when mode changes
  useEffect(() => {
    // If coming from external add, we already have the data from location state
    if (isExternalAdd && mode === MODES.ADD) {
      // console.log('Already initialized from external add');
      return;
    }
    if (mode === MODES.BROWSE) {
      setIsExternalAdd(false);
    }
    if (!(mode === MODES.EDIT || mode === MODES.ADD) || hasData) {
      // console.log('returnnn');
      return;
    }
    clearValidationErrors();

    setFormData((prev) => {
      const update: Partial<BankDetailSaveRequest> = {};

      // Basic fields
      [
        'accountName',
        'accountCode',
        'sno',
        'accountNo',
        'acType',
        'acTypeCode',
        'upi',
        'bankName',
        'bankBranch',
        'bankBranchAddress',
        'swiftCode',
        'ifscCode',
        'defaultText',
        'defaultTag',
        'accountHolderName',
        'searchKey',
        'tempKeyCode',
      ].forEach((key) => {
        const value = (bankData as any)[key];
        if (value != null) (update as any)[key] = String(value);
      });

      // Object fields
      if (bankData.attachmentDTO) {
        update.attachmentDTO = {
          ...prev.attachmentDTO,
          ...bankData.attachmentDTO,
        } as AttachmentDTO;
      }

      if (bankData.modifyReasonMdlDTO) {
        update.modifyReasonMdlDTO = {
          ...prev.modifyReasonMdlDTO,
          ...bankData.modifyReasonMdlDTO,
        } as ModifyReasonMdlDTO;
      }

      // Fallback
      // if (!update.accountHolderName && bankData.accountName) {
      //   update.accountHolderName = String(bankData.accountName);
      // }

      return { ...prev, ...update };
    });
  }, [mode]);

  const callModifyReasonHistoryApis = async (id: string | number) => {
    // console.log('callModifyReasonHistoryApis');
    try {
      const code =
        typeof id === 'string' || typeof id === 'number'
          ? id.toString()
          : formData.searchKey;
      if (code) {
        const response = await getModifyHistoryApi(code, config);
        // console.log('getModifyHistoryApi', response);
        const mappedData =
          (response as ApiResponseModifyReason)?.data?.map((item, index) => ({
            id: String(index + 1),
            reason: item?.modifyReason || '',
            remark: item?.remark || '',
            mode: item?.mode || '',
            dateTime: item?.dateTime || '',
            userName: item?.userName || '',
            accountUnit: item.siteSName || '',
          })) || [];
        setModifyHistory(mappedData);
      }
    } catch (error) {
      console.error(error);
    }
  };

  const fetchModifyReasons = async () => {
    try {
      const res = (await getModifyReason(config)) as ApiResponseModifyReasons;
      // console.log('fetchMod', res);
      setModifyReasons(res?.data || []);
    } catch {
      // console.log('elseee');
      setModifyReasons([]);
    }
  };

  const handleModifyChange = (data: any) => {
    // console.log('Modify data:', data);
    const modifyData = {
      keyCode: data.reason?.code || '',
      keyValue: data.reason?.name || '',
      remark: data?.remark,
      mode: mode === MODES.EDIT ? 'UPDATE' : 'DELETE',
      lstCancelReason: null,
    };
    setFormData((prev) => ({
      ...prev,
      modifyReasonMdlDTO: {
        ...prev.modifyReasonMdlDTO,
        ...modifyData,
      },
    }));
    dispatch(
      updateBankData({
        modifyReasonMdlDTO: {
          ...data,
          keyCode: data.reason?.code || '',
          keyValue: data.reason?.name || '',
          mode: mode === MODES.EDIT ? 'UPDATE' : 'DELETE',
          lstCancelReason: null,
        },
      })
    );
  };

  const handleCloseModal = async (state: boolean) => {
    if (state === false) {
      setOpenCloseModal(false);
    } else {
      if (content === 'save the bank detail.') {
        onSave();
      }
      if (content === 'You want to close.') {
        // handleClose();
      }
      // if (content === 'cancel the changes.') {

      // }
      setOpenCloseModal(false);
    }
  };

  const fetchAccountTypes = async () => {
    try {
      const response = await getAcType(config);
      if (response && 'data' in response && Array.isArray(response.data)) {
        setAcTypeOptions(response.data);
      } else if (response && Array.isArray(response)) {
        setAcTypeOptions(response);
      }
    } catch (err) {
      console.error('Error fetching account types:', err);
    }
  };

  // Create a mapping function
  const mapToMultiHelpType = (
    account: LinkAccountRecord
  ): LinkAccountRecordForMultiHelp => {
    return {
      ...account,
      code: account.accountCode, // Map accountCode to code
    };
  };

  // Link Account fetch function for DmMultiHelp
  const fetchLinkAccounts = async (
    page: number,
    pageSize: number,
    field: string | null
  ) => {
    const searchTerm = linkAccountSearchRef.current;
    const payload: PaginationRequest =
      field === ''
        ? {
          page: page.toString(),
          size: pageSize.toString(),
        }
        : {
          page: page.toString(),
          size: pageSize.toString(),
          filters: [
            {
              field: field || '',
              operator: 'beginswith',
              value: searchTerm,
              dataType: 'String',
            },
          ],
          sort: [
            {
              field: field || '',
              order: 'desc',
            },
          ],
        };
    try {
      const response = await getLinkAccount(payload, config);
      let eop = false;
      let data: LinkAccountRecord[] = [];
      let totalCount = 0;
      if (response && 'data' in response && Array.isArray(response.data)) {
        // Response is ApiResponse<LinkAccountRecord[]>
        data = response.data;
        totalCount = response.totalCount || 0; // Access totalCount from ApiResponse
        eop = response.eop || false;
      } else if (Array.isArray(response)) {
        // Response is LinkAccountRecord[]
        data = response;
        totalCount = data.length; // No totalCount, use array length
      }

      // Map to required type
      const mappedData = data.map(mapToMultiHelpType);

      return {
        data: mappedData,
        isLast: eop || page * pageSize >= totalCount,
      };
    } catch (err) {
      console.error('Error fetching link accounts:', err);
      return { data: [], isLast: true };
    }
  };
  // Handle link account selection
  const handleLinkAccountSelect = (account: LinkAccountRecordForMultiHelp) => {
    // Convert back to original type if needed, or use directly
    setFormData((prev) => ({
      ...prev,
      accountName: account.name,
      accountCode: account.accountCode, // Use accountCode from mapped type
    }));
  };

  const handleInputChange = (
    field: keyof BankDetailSaveRequest,
    value: any
  ) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));

    // Clear validation error for this field when user starts typing
    if (validationErrors[field]) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }

    dispatch(updateBankData({ [field]: value }));
  };

  // Handle account type selection
  const handleAcTypeChange = (value: AcTypeRecord | null) => {
    if (value) {
      handleInputChange('acType', value.name);
      handleInputChange('acTypeCode', value.code);
    } else {
      handleInputChange('acType', '');
      handleInputChange('acTypeCode', '');
    }
  };
  const handleImageChange = async (file: File | null, previewUrl: string) => {
    if (!file) {
      // Update Redux with serializable data
      dispatch(
        updateQrImage({
          fileName: '',
          fileSize: 0,
          fileType: '',
          previewUrl: '',
          lastModified: 0,
          originalFile: null, // Store minimal file info
        })
      );
      dispatch(
        updateBankData({
          attachmentDTO: null,
        })
      );
      setFormData((prev) => ({
        ...prev,
        attachmentDTO: {
          fileLink: '',
          fileName: '',
          ruleCode: '',
          isNew: null,
          isDelete: null,
          fileType: null,
          sno: prev.attachmentDTO?.sno,
        },
      }));
      return;
    }

    // Extract serializable data from the File object
    const imageData = {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      previewUrl: previewUrl,
      lastModified: file.lastModified,
      originalFile: {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified,
      },
    };

    // Update image in Redux with serializable data
    dispatch(updateQrImage(imageData));

    try {
      const imageDataRes = await uploadImage(file, config);
      const { fileName: uploadedFileName, filePath, folderName } = imageDataRes;
      // console.log('bankData', bankData);
      const attachmentDTO = {
        fileLink: filePath,
        fileName: uploadedFileName,
        ruleCode: ruleCode,
        isNew: '1',
        isDelete: bankData?.isImagePresent ? '1' : '0',
        fileType: fileType,
        sno: formData.sno,
      };
      // console.log('atttacc', attachmentDTO);
      dispatch(
        updateBankData({
          attachmentDTO: attachmentDTO,
        })
      );
      setFormData((prev) => ({
        ...prev,
        attachmentDTO: attachmentDTO,
      }));
    } catch (error) {
      console.error('Error uploading image:', error);
      // Optionally show an error message to the user
    }
  };

  const validateBeforeSave = (): boolean => {
    const errors: Record<string, string> = {};

    // Define mandatory fields and their error messages
    const mandatoryFields = [
      { key: 'accountHolderName', label: 'Account Holder Name' },
      { key: 'accountNo', label: 'Account No.' },
      { key: 'bankName', label: 'Bank Name' },
      { key: 'bankBranch', label: 'Bank Branch' },
      { key: 'acTypeCode', label: 'Account Type' },
    ];

    // Check each mandatory field
    mandatoryFields.forEach(({ key, label }) => {
      const value = formData[key as keyof BankDetailSaveRequest];
      if (!value || (typeof value === 'string' && value.trim() === '')) {
        errors[key] = `${label} is required`;
      }
    });

    // Check for Link Account in ADD mode
    if (
      mode === MODES.ADD &&
      (!formData.accountCode || formData.accountCode.trim() === '')
    ) {
      errors['linkAccount'] = 'Link With Account is required';
    }

    setValidationErrors(errors);

    // Return true if there are validation errors
    return Object.keys(errors).length > 0;
  };

  const handleSave = () => {
    const hasValidationErrors = validateBeforeSave();

    if (hasValidationErrors) {
      // Show error message
      setError('Please fill all mandatory fields');
      setTimeout(() => setError(''), 3000);
      return; // Stop execution if validation fails
    }
    if (mode === MODES.EDIT && bankData.accountCode !== undefined) {
      setModifyModal(true);
    } else {
      setContent('save the bank detail.');
      setOpenCloseModal(true);
    }
  };

  const handleDelete = () => {
    if (mode === MODES.BROWSE) {
      setModifyModal(true);
    }
  };

  // Save handler
  const onSave = async () => {
    setLoading(true);
    setError('');
    setSuccess('');
    // console.log('onSaveDormData', formData);
    try {
      const response = await saveBankDetail(formData, config);
      if (
        typeof response === 'object' &&
        response !== null &&
        'status' in response
      ) {
        if (response?.status === 'success') {
          showToast('success', 'Bank Account Detail saved successfully.');
          setSuccess('Bank account saved successfully');
          dispatch(resetBankData());
          resetFormData();
          setTimeout(() => setSuccess(''), 3000);
          setMode(MODES.BROWSE);
          clearValidationErrors();
          return true;
        }
        if (response?.status === 'fail') {
          const errorMessage = response?.error?.[0];
          showToast('error', errorMessage || '');
          return false;
        }
      }
    } catch (err) {
      setError('Error saving bank account');
      setTimeout(() => setError(''), 3000);
      console.error('Save error:', err);
      return false;
    } finally {
      setLoading(false);
    }
  };

  // Delete handler
  const onDelete = async () => {
    if (!formData.accountCode || !formData.sno) {
      setError('No account selected for deletion');
      return;
    }

    // Check if modifyReasonMdlDTO exists
    if (!formData.modifyReasonMdlDTO) {
      setError('Modify reason is required for deletion');
      return;
    }

    setLoading(true);
    try {
      const code = `${formData.accountCode}-${formData.sno}`;

      // TypeScript now knows this is not null/undefined
      const deletePayload = formData.modifyReasonMdlDTO;

      const response = await deleteBankDetail(code, deletePayload, config);
      console.log('responseDelete', response);
      if (
        typeof response === 'object' &&
        response !== null &&
        'status' in response
      ) {
        if (response.status === 'success') {
          showToast('success', 'Record deleted successfully.');
          setSuccess('Bank account deleted successfully');
          setTimeout(() => setSuccess(''), 3000);
          dispatch(resetBankData());
          resetFormData();
          setMode(MODES.BROWSE);
          setModifyModal(false);
        }
        if (response.status === 'fail') {
          const errorMessage = response?.error?.[0];
          showToast('error', errorMessage || '');
        }
      }
    } catch (err) {
      setError('Failed to delete bank account');
      setTimeout(() => setError(''), 3000);
      console.error('Delete error:', err);
    } finally {
      setLoading(false);
    }
  };

  const getRuleCodeDefault = () => {
    getDefaultValue(config)
      .then((response) => {
        // console.log('getDefault', response);

        // Check if response exists and has at least one element
        if (!response || !Array.isArray(response) || response.length === 0) {
          console.error('No data received in response');
          return;
        }

        const newUpiImageInfo = response[0];
        dispatch(
          updateBankData({
            defaultData: {
              upiImageInfo: newUpiImageInfo,
            },
          })
        );
      })
      .catch((error) => {
        console.error('Error fetching default value:', error);
      });
  };

  // Handler for TopBar actions
  const handleAction = useCallback(
    (action: string) => {
      // console.log('action', action);
      switch (action) {
        case 'Add':
          setMode(MODES.ADD);
          fetchAccountTypes();
          dispatch(resetBankData());
          resetFormData();
          getRuleCodeDefault();
          setIsExternalAdd(false); // Reset when adding manually
          break;
        case 'Edit':
          setMode(MODES.EDIT);
          fetchAccountTypes();
          getRuleCodeDefault();
          setIsExternalAdd(false); // Reset when editing
          break;
        case 'Delete':
          setContent('delete the bank detail.');
          handleDelete();
          // setOpenCloseModal(true);
          setMode(MODES.BROWSE);
          break;
        case 'Print':
          // console.log(`Printing Bank Account: ${formData.accountCode}`);
          window.print();
          break;
        case 'Save':
          handleSave();
          break;
        case 'Cancel':
          setMode(MODES.BROWSE);
          dispatch(clearQrImage(), resetBankData());
          resetFormData();
          clearValidationErrors();
          break;
        case 'ManageFile':
          setManageAttachmentOpen(true);
          break;
        default:
          break;
      }
    },
    [formData, onSave, onDelete]
  );

  const handleSearchClick = () => {
    setIsSearchModalOpen(true);
  };

  const handleSearchClose = () => {
    setIsSearchModalOpen(false);
  };

  // Define columns for DmMultiHelp
  const linkAccountColumns = [
    {
      field: 'name',
      headerName: 'Account Name',
      width: 200,
      renderCell: (params: any) => (
        <Typography variant="body2" sx={{ fontWeight: 500 }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'manualCode',
      headerName: 'Manual Code',
      width: 120,
      renderCell: (params: any) => (
        <Typography variant="body2" sx={{ color: 'text.secondary' }}>
          {params.value}
        </Typography>
      ),
    },
    {
      field: 'city',
      headerName: 'City',
      width: 150,
      renderCell: (params: any) => (
        <Typography variant="body2">{params.value}</Typography>
      ),
    },
    {
      field: 'displayName',
      headerName: 'Display Name',
      width: 180,
      renderCell: (params: any) => (
        <Typography variant="body2" sx={{ fontStyle: 'italic' }}>
          {params.value}
        </Typography>
      ),
    },
  ];

  const moveRec = async (row: BankDetailRecord) => {
    try {
      dispatch(resetBankData());
      const code = row.searchKey;
      setSelectedRow(code);
      const response = await moveRecBankDetail(code, config);

      if (response) {
        const data = 'data' in response ? response.data : response;
        // console.log('Move record successful:', data);
        const isImagePresent = !!data?.attachmentDTO?.fileLink; // More concise
        // Sanitize data for Redux to match BankDetailState types
        const sanitizedReduxData = {
          ...data,
          isImagePresent: isImagePresent,
          attachmentDTO: data.attachmentDTO
            ? {
              ...data.attachmentDTO,
              isNew: data.attachmentDTO.isNew
                ? Number(data.attachmentDTO.isNew)
                : 0,
              isDelete: data.attachmentDTO.isDelete
                ? Number(data.attachmentDTO.isDelete)
                : 0,
            }
            : undefined,
        };

        dispatch(setBankData(sanitizedReduxData));

        // Update formData with the fetched data
        const sanitizedFormData: BankDetailSaveRequest = Object.keys(
          data
        ).reduce((acc, key) => {
          const value = (data as any)[key];

          if (key === 'attachmentDTO' && value && typeof value === 'object') {
            // Handle attachmentDTO specifically
            if (value.fileLink) {
              // If fileLink exists, set isNew and isDelete to '0'
              (acc as any)[key] = {
                ...value,
                isNew: '0',
                isDelete: '0',
                fileName: value.fileName || '',
                fileType: value.fileType || '',
                sno: row.sno || '',
              };
            } else {
              // If no fileLink, keep as is or provide defaults
              (acc as any)[key] = {
                ...value,
                fileName: value.fileName || '',
                fileType: value.fileType || '',
                sno: row.sno || '',
              };
            }
          } else if (typeof value === 'string' || value === null) {
            (acc as any)[key] = value || '';
          } else if (typeof value === 'object') {
            (acc as any)[key] = value;
          }
          return acc;
        }, {} as BankDetailSaveRequest);

        // console.log('sanitizedData', sanitizedFormData);
        setFormData(sanitizedFormData);

        setMode(MODES.BROWSE);
        fetchAccountTypes();

        if (isImagePresent) {
          const queryParams = {
            fileLink: data?.attachmentDTO?.fileLink,
            ruleCode: data?.attachmentDTO?.ruleCode,
          };
          const imageResponse = await viewImage(queryParams, config);
          const base64Data = imageResponse?.data;
          const fileType = imageResponse?.fileType || 'image/jpeg';
          if (base64Data) {
            let previewUrl = base64Data;
            if (!base64Data.startsWith('data:')) {
              const mimeType = fileType || 'image/jpeg';
              previewUrl = `data:${mimeType};base64,${base64Data}`;
            }
            dispatch(
              updateQrImage({
                file: null,
                previewUrl: previewUrl,
              })
            );
          }
        }

        const manageAttachmentData = await getDefaultValueByRuleCode(
          bankDetailManageAttachmentRuleCode,
          config
        );
        if (manageAttachmentData) {
          dispatch(updateBankData({ manageAttachment: manageAttachmentData }));
          // setAttachmentRules(manageAttachmentData);
        }
      }
    } catch (err) {
      console.error('Error moving record:', err);
    }
  };

  const handleModifyClose = () => {
    setModifyModal(false);
  };

  const handleModifySubmit = async () => {
    const hasValidationErrors = validateBeforeSave();
    if (hasValidationErrors) {
      setError('Please fill all mandatory fields');
      setTimeout(() => setError(''), 3000);
      return; // Don't proceed if validation fails
    }
    if (mode === MODES.BROWSE) {
      onDelete();
      return;
    }
    const isSaved = await onSave();
    if (isSaved) {
      setMode(MODES.BROWSE);
      setModifyModal(false);
      dispatch(resetBankData());
      resetFormData();
      dispatch(clearQrImage());
    }
  };

  const clearValidationErrors = () => {
    setValidationErrors({});
  };

  const handleCloseManageAttachment = () => {
    setManageAttachmentOpen(false);
  };

  const handleLinkAccountChange = (value: any) => {
    if (typeof value === 'string') {
      setFormData((prev) => ({
        ...prev,
        accountName: value,
        accountCode: '',
      }));
      dispatch(
        updateBankData({
          accountName: value,
          accountCode: '',
        })
      );
      // Trigger search when typing
      // setLinkAccountSearch(value);
      linkAccountSearchRef.current = value;
    } else {
      setFormData((prev) => ({
        ...prev,
        accountName: value.name,
        accountCode: value.accountCode,
      }));
      dispatch(
        updateBankData({
          accountName: value.name,
          accountCode: value.accountCode,
        })
      );
      // setLinkAccountSearch(value.name);
    }

    // Clear validation error
    if (validationErrors['linkAccount']) {
      setValidationErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors['linkAccount'];
        return newErrors;
      });
    }
  };

  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      {loading && <Loader content="Bank Account Detail" />}

      <DmBox
        sx={{ flexGrow: 1, backgroundColor: '#ffd8f7a6', minHeight: '100vh' }}
      >
        <DmTopBar
          title="Bank Account Detail"
          mode={mode}
          onAction={handleAction}
          onSearchClick={handleSearchClick}
          hasData={hasData}
          MODES={MODES}
          theme={theme}
          permissions={topBarPermission}
        />
        <DmBox
          sx={{
            height: 'calc(100vh - 64px)',
            overflow: 'auto',
            position: 'relative',
          }}
        >
          <Container maxWidth="lg" sx={{ mt: 2, pb: 4 }}>
            <Paper
              elevation={2}
              sx={{
                borderRadius: 3,
                overflow: 'hidden',
                boxShadow: '0 8px 32px rgba(0,0,0,0.08)',
                background: 'linear-gradient(145deg, #ffffff 0%, #f8f9fa 100%)',
                '@keyframes fadeIn': {
                  '0%': { opacity: 0, transform: 'translateY(-10px)' },
                  '100%': { opacity: 1, transform: 'translateY(0)' },
                },
              }}
            >
              <Box sx={{ p: { xs: 2, sm: 3, md: 4 } }}>
                <Grid container spacing={3}>
                  {/* Left Column - Main Details */}
                  <Grid item xs={12} md={8}>
                    <Grid container spacing={3}>
                      {/* Link With Account */}
                      <Grid item xs={12}>
                        <Typography
                          variant="subtitle1"
                          fontWeight={600}
                          color="primary"
                          gutterBottom
                        >
                          Link With Account
                        </Typography>

                        <DmMultiHelp<LinkAccountRecordForMultiHelp>
                          value={formData.accountName || ''}
                          setValue={(
                            value: string | LinkAccountRecordForMultiHelp
                          ) => {
                            handleLinkAccountChange(value);
                          }}
                          label="Search Account"
                          columns={linkAccountColumns}
                          rows={linkAccountRows as any[]}
                          setRows={
                            setLinkAccountRows as React.Dispatch<
                              React.SetStateAction<any[]>
                            >
                          }
                          setSelectedRow={handleLinkAccountSelect}
                          fetchRows={fetchLinkAccounts}
                          pageSize={10} // Changed from 5 to 10 for smoother pagination
                          disabled={
                            isDisabled ||
                            hasData ||
                            (action === 'add' && mode === MODES.ADD)
                          }
                          required
                          error={!!validationErrors['linkAccount']}
                          helperText={validationErrors['linkAccount']}
                          defaultSortColumn="name" // Add default sort
                          defaultSortDirection="asc" // Add default direction
                          idField="code" // Specify which field to use as unique identifier
                        />
                      </Grid>

                      {/* Account Details */}
                      <Grid item xs={12}>
                        <Typography
                          variant="subtitle1"
                          fontWeight={600}
                          color="primary"
                          gutterBottom
                          sx={{ mt: 2 }}
                        >
                          Account Details
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={8}>
                            <DmTextfield
                              label="Account Holder Name"
                              value={formData.accountHolderName}
                              onChange={(e) =>
                                handleInputChange(
                                  'accountHolderName',
                                  e.target.value
                                )
                              }
                              fullWidth
                              disabled={isDisabled}
                              required
                              size="small"
                              error={!!validationErrors['accountHolderName']}
                              helperText={validationErrors['accountHolderName']}
                              inputProps={{ maxLength: 100 }}
                            />
                          </Grid>
                          <Grid item xs={12} sm={4}>
                            <DmTextfield
                              label="Account No."
                              value={formData.accountNo}
                              onChange={(e) =>
                                handleInputChange('accountNo', e.target.value)
                              }
                              fullWidth
                              disabled={isDisabled}
                              required
                              size="small"
                              error={!!validationErrors['accountNo']}
                              helperText={validationErrors['accountNo']}
                              inputProps={{ maxLength: 20 }}
                            />
                          </Grid>
                        </Grid>
                      </Grid>

                      {/* Bank Details */}
                      <Grid item xs={12}>
                        <Typography
                          variant="subtitle1"
                          fontWeight={600}
                          color="primary"
                          gutterBottom
                        >
                          Bank Details
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={6}>
                            <DmTextfield
                              label="Bank"
                              value={formData.bankName}
                              onChange={(e) =>
                                handleInputChange('bankName', e.target.value)
                              }
                              fullWidth
                              disabled={isDisabled}
                              required
                              size="small"
                              error={!!validationErrors['bankName']}
                              helperText={validationErrors['bankName']}
                              inputProps={{ maxLength: 35 }}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <DmTextfield
                              label="Branch"
                              value={formData.bankBranch}
                              onChange={(e) =>
                                handleInputChange('bankBranch', e.target.value)
                              }
                              fullWidth
                              disabled={isDisabled}
                              required
                              size="small"
                              error={!!validationErrors['bankBranch']}
                              helperText={validationErrors['bankBranch']}
                              inputProps={{ maxLength: 35 }}
                            />
                          </Grid>
                        </Grid>
                      </Grid>

                      {/* Branch Address */}
                      <Grid item xs={12}>
                        <DmAutosizeTextarea
                          label="Branch Address"
                          value={formData.bankBranchAddress}
                          onChange={(e: React.ChangeEvent<HTMLInputElement>) =>
                            handleInputChange(
                              'bankBranchAddress',
                              e.target.value
                            )
                          }
                          fullWidth
                          disabled={isDisabled}
                          minRows={2}
                          maxRows={4}
                          size="small"
                          inputProps={{ maxLength: 250 }}
                        />
                      </Grid>

                      {/* Additional Details */}
                      <Grid item xs={12}>
                        <Typography
                          variant="subtitle1"
                          fontWeight={600}
                          color="primary"
                          gutterBottom
                        >
                          Additional Details
                        </Typography>
                        <Grid container spacing={2}>
                          <Grid item xs={12} sm={12}>
                            <DmTextfield
                              label="UPI ID"
                              value={formData.upi}
                              onChange={(
                                e: React.ChangeEvent<HTMLInputElement>
                              ) => handleInputChange('upi', e.target.value)}
                              fullWidth
                              disabled={isDisabled}
                              placeholder="username@upi"
                              size="small"
                              inputProps={{ maxLength: 250 }}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <DmTextfield
                              label="Swift Code"
                              value={formData.swiftCode}
                              onChange={(
                                e: React.ChangeEvent<HTMLInputElement>
                              ) =>
                                handleInputChange('swiftCode', e.target.value)
                              }
                              fullWidth
                              disabled={isDisabled}
                              size="small"
                              inputProps={{ maxLength: 15 }}
                            />
                          </Grid>
                          <Grid item xs={12} sm={6}>
                            <DmTextfield
                              label="IFSC Code"
                              value={formData.ifscCode}
                              onChange={(
                                e: React.ChangeEvent<HTMLInputElement>
                              ) =>
                                handleInputChange('ifscCode', e.target.value)
                              }
                              fullWidth
                              disabled={isDisabled}
                              size="small"
                              inputProps={{ maxLength: 11 }}
                            />
                          </Grid>
                        </Grid>
                      </Grid>
                    </Grid>
                  </Grid>

                  {/* Right Column - Side Details */}
                  <Grid item xs={12} md={4}>
                    <Paper
                      elevation={0}
                      sx={{
                        p: 3,
                        borderRadius: 2,
                        border: '1px solid',
                        borderColor: 'divider',
                        bgcolor: 'background.paper',
                        height: '100%',
                      }}
                    >
                      {/* Account Type */}
                      <Box sx={{ mb: 3 }}>
                        <Typography
                          variant="subtitle1"
                          fontWeight={600}
                          color="primary"
                          gutterBottom
                        >
                          A/C Type
                        </Typography>
                        <DmAutocomplete<AcTypeRecord>
                          options={acTypeOptions}
                          getOptionLabel={(option) => option.name}
                          value={
                            acTypeOptions.find(
                              (opt) => opt.code === formData.acTypeCode
                            ) || null
                          }
                          onChange={(_, value) => {
                            handleAcTypeChange(value);
                            // Clear validation error
                            if (validationErrors['acTypeCode']) {
                              setValidationErrors((prev) => {
                                const newErrors = { ...prev };
                                delete newErrors['acTypeCode'];
                                return newErrors;
                              });
                            }
                          }}
                          isOptionEqualToValue={(option, value) =>
                            option.code === value.code
                          }
                          disabled={isDisabled}
                          size="small"
                          textFieldProps={{
                            fullWidth: true,
                            size: 'small',
                            label: 'Select Account Type',
                            variant: 'outlined',
                            required: true,
                            error: !!validationErrors['acTypeCode'],
                            helperText: validationErrors['acTypeCode'],
                          }}
                        />
                      </Box>

                      {/* Default Account */}
                      <Box sx={{ mb: 3 }}>
                        <Typography
                          variant="subtitle1"
                          fontWeight={600}
                          color="primary"
                          gutterBottom
                        >
                          Default Account *
                        </Typography>
                        <RadioGroup
                          value={formData.defaultTag}
                          onChange={(
                            e: React.ChangeEvent<HTMLInputElement>
                          ) => {
                            handleInputChange('defaultTag', e.target.value);
                            handleInputChange(
                              'defaultText',
                              e.target.value === '1' ? 'Yes' : 'No'
                            );
                          }}
                        >
                          {defaultOptions.map((option) => (
                            <FormControlLabel
                              key={option.code}
                              value={option.code.toString()}
                              control={<Radio size="small" />}
                              label={option.name}
                              disabled={isDisabled}
                            />
                          ))}
                        </RadioGroup>
                      </Box>

                      {/* UPI QR Upload */}
                      <Box>
                        <Typography
                          variant="subtitle1"
                          fontWeight={600}
                          color="primary"
                          gutterBottom
                        >
                          UPI QR Code
                        </Typography>
                        <DmImageUpload
                          onImageChange={handleImageChange}
                          currentImage={bankData?.qrImage?.previewUrl} // Add current image URL if you have one
                          disabled={isDisabled}
                          label="UPI QR Code"
                          maxSize={size} // 5MB in KB
                          fileName={`upi-qr-${formData.accountCode || 'temp'}`}
                        />
                        {uploadedFiles.length > 0 && (
                          <Typography
                            variant="caption"
                            color="text.secondary"
                            sx={{ mt: 1, display: 'block' }}
                          >
                            Uploaded: {uploadedFiles[0].name}
                          </Typography>
                        )}
                      </Box>
                    </Paper>
                  </Grid>
                </Grid>
              </Box>
            </Paper>
          </Container>
        </DmBox>
      </DmBox>

      <ModifyReason
        openCancelModel={modifyModal}
        handleCancelClose={handleModifyClose}
        selectedRow={selectedRow}
        onSubmit={handleModifySubmit}
        fetchHistory={callModifyReasonHistoryApis}
        historyRows={modifyHistory}
        historyLoading={historyLoading}
        fetchReason={fetchModifyReasons}
        modifyOptions={modifyReasons}
        handleModifyChange={(data) => handleModifyChange(data)}
      />

      <DmConfirmationModal
        state={content}
        openCloseModal={openCloseModal}
        handleCloseModal={handleCloseModal}
      />

      <DmSearchModal
        isSearchModalOpen={isSearchModalOpen}
        setIsSearchModalOpen={setIsSearchModalOpen}
        searchColumns={searchColumns}
        modalTitle={'Search Bank Accounts'}
        isSelect={false}
        selectLinkedUserClick={(row: BankDetailRecord | BankDetailRecord[]) => {
          if (!Array.isArray(row)) {
            // console.log('selectLinkedUserClick', row);
            moveRec(row);
          }
        }}
        // isMobile={isMobile}
        // specificColumn
        sortfield={'accountName'}
        fetchRows={getAllBankDetails}
        getRowId={(row) => row.searchKey}
        config={config}
        idField={'searchKey'}
        headerName="accountName"
      />

      <DmManageAttachment
        open={manageAttachmentOpen}
        onClose={handleCloseManageAttachment}
        attachmentRules={bankData?.manageAttachment}
        config={config}
        subCode={formData.accountCode}
        sno={formData.sno}
        title="Manage Attachments"
        mode="edit"
        getApi={getAllAttachments}
        saveApi={saveUploadedAttachment}
        deleteApi={deleteAttachment}
        viewApi={viewImage}
        remarkApi={giveRemark}
      />
    </ThemeProvider>
  );
};

export default BankAccountDetail;
