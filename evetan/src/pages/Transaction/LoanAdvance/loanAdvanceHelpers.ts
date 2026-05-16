// loanAdvanceHelpers.ts
import dayjs, { Dayjs } from 'dayjs';
import { LoanInstallmentDto } from '../../../services/LoanAdvanceEntryApis/api';


export const parseDateFromApi = (dateStr: string | null): string => {
  if (!dateStr) return '';
  
  // If it's already a Unix timestamp
  if (/^\d+$/.test(dateStr.trim())) {
    return dateStr;
  }
  
  // Try to parse DD-MMM-YYYY format
  try {
    // Handle common date formats from API
    const formats = ['DD-MMM-YYYY', 'YYYY-MM-DD', 'DD/MM/YYYY'];
    
    for (const format of formats) {
      const date = dayjs(dateStr, format);
      if (date.isValid()) {
        return Math.floor(date.valueOf() / 1000).toString();
      }
    }
  } catch (error) {
    console.error('Error parsing date:', error);
  }
  
  return '';
};
// Pure helper functions - no Redux/store dependencies
export const formatDateToTimestamp = (date: Dayjs | null): string => {
  if (!date) return '';
  return Math.floor(date.toDate().getTime() / 1000).toString();
};

// Update your loanAdvanceHelpers.ts file
export const formatDateForDisplay = (dateStr: string): string => {
  if (!dateStr) return '';
  
  // Check if already in DD-MMM-YYYY format
  const ddMMMYYYYRegex = /^\d{1,2}-[A-Za-z]{3}-\d{4}$/;
  if (ddMMMYYYYRegex.test(dateStr.trim())) {
    return dateStr;
  }
  
  // Try to parse as Unix timestamp
  try {
    const timestamp = parseInt(dateStr);
    if (!isNaN(timestamp)) {
      return dayjs(timestamp * 1000).format('DD-MMM-YYYY');
    }
  } catch (error) {
    console.error('Error parsing date:', error);
  }
  
  // Try to parse as other date format
  try {
    return dayjs(dateStr).format('DD-MMM-YYYY');
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateStr; // Return original if can't parse
  }
};

// Calculate number of installments based on loan amount and installment amount
export const calculateNumberOfInstallments = (
  loanAmount: string,
  installmentAmount: string
): string => {
  const loanAmt = parseFloat(loanAmount || '0');
  const installAmt = parseFloat(installmentAmount || '0');
  
  if (loanAmt <= 0 || installAmt <= 0) {
    return '0';
  }
  
  // Calculate ceiling to handle partial installments
  const installments = Math.ceil(loanAmt / installAmt);
  return installments.toString();
};

// Calculate installments with proper date distribution
export const calculateInstallments = (
  loanAmount: string,
  installmentAmount: string,
  dueDate: string
): LoanInstallmentDto[] => {
  const loanAmt = parseFloat(loanAmount || '0');
  const installAmt = parseFloat(installmentAmount || '0');
  
  if (loanAmt <= 0 || installAmt <= 0 || !dueDate) {
    return [];
  }

  // Calculate number of installments
  const installments = Math.ceil(loanAmt / installAmt);
  
  const installmentList: LoanInstallmentDto[] = [];
  let remainingAmount = loanAmt;
  const baseDate = dayjs(parseInt(dueDate) * 1000);

  for (let i = 1; i <= installments; i++) {
    // Calculate installment date (monthly from due date)
    const installmentDate = baseDate.add(i - 1, 'month');
    
    // For the last installment, use remaining amount
    let currentInstallmentAmt = i === installments ? remainingAmount : installAmt;
    
    // Ensure amount is positive and has max 2 decimal places
    currentInstallmentAmt = Math.max(0, currentInstallmentAmt);
    
    installmentList.push({
      docId: null,
      vsno: i.toString(),
      installmentAmt: currentInstallmentAmt.toFixed(2),
      receiveAmt: '0.00',
      isStatus: '0',
      installmentDate: formatDateToTimestamp(installmentDate),
    });

    remainingAmount -= currentInstallmentAmt;
  }

  return installmentList;
};

export const validateFormData = (formData: any): string[] => {
  const errors: string[] = [];
  
  if (!formData.employeeCode) errors.push('Employee is required');
  if (!formData.vType) errors.push('Loan type is required');
  if (!formData.installmentAmt || parseFloat(formData.installmentAmt) <= 0) {
    errors.push('Valid installment amount is required');
  }
  if (!formData.dueDate) errors.push('Due date is required');
  if (!formData.vDate) errors.push('Voucher date is required');
  
  return errors;
};