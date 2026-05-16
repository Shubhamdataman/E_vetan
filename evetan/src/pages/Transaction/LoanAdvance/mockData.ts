// import { LoanType, EmployeeDetail, LoanRecordDetail, ModifyReason, ModifyReasonDetail } from './../../../services/LoanAdvanceEntryApis/api';

// export const mockLoanTypes: LoanType[] = [
//   { name: 'Receive Salary Advance', code: '39' },
//   { name: 'Personal Loan', code: '40' },
//   { name: 'Vehicle Loan', code: '41' },
//   { name: 'Home Loan', code: '42' },
//   { name: 'Education Loan', code: '43' },
// ];

// export const mockEmployees: EmployeeDetail[] = [
//   {
//     manualCode: '25104',
//     employeeName: 'Masnxssdsgid',
//     departmentCode: '1000100000000000039',
//     departmentName: 'Production',
//     employeeCode: '1000100000000000345'
//   },
//   {
//     manualCode: '',
//     employeeName: 'Manssdsgid',
//     departmentCode: '1000100000000000039',
//     departmentName: 'Production',
//     employeeCode: '1000100000000000342'
//   },
//   {
//     manualCode: 'jsksr',
//     employeeName: 'Dhilgojar',
//     departmentCode: '1000100000000000039',
//     departmentName: 'Production',
//     employeeCode: '1000100000000000346'
//   },
//   {
//     manualCode: 'EMP001',
//     employeeName: 'John Doe',
//     departmentCode: '1000100000000000280',
//     departmentName: 'Sales',
//     employeeCode: '1000100000000000357'
//   },
//   {
//     manualCode: 'EMP002',
//     employeeName: 'Jane Smith',
//     departmentCode: '1000100000000000281',
//     departmentName: 'HR',
//     employeeCode: '1000100000000000358'
//   },
// ];

// export const mockLoanRecord: LoanRecordDetail = {
//   docId: '100010362500000032',
//   loanType: 'Loan',
//   vno: '27',
//   recIdPrefix: '/LOAN25HO',
//   recId: '27/LOAN25HO',
//   employeeCode: '1000100000000000032',
//   employeeName: 'Ashwani pandey jee',
//   departmentCode: '1000100000000000280',
//   departmentName: 'Sales',
//   remark: 'KRSNA',
//   totalInstallments: '3',
//   dueDate: '21-Jan-2026',
//   installmentAmt: '3000.0000000',
//   isOpening: '1',
//   preparedBy: 'SA',
//   preparedDt: '2026-01-22 17:17:47.138',
//   site_Code: '1',
//   approvedBy: 'SA',
//   approvalDateTime: '2026-01-27 13:38:00.721',
//   wtaCode: null,
//   transferDt: null,
//   u_EntDt_LatestLine: '2026-01-27 13:38:00.721',
//   preparedByIP: null,
//   preparedInfo: 'SA 22-Jan-2026 17:17:47',
//   modifiedInfo: 'SA 22-Jan-2026 17:22:43',
//   approvedInfo: 'SA 27-Jan-2026 13:38:00',
//   loanInstallmentDtoList: [
//     {
//       docId: '100010362500000032',
//       vsno: '1',
//       installmentAmt: '5000.0000000',
//       receiveAmt: '2000.0000000',
//       isStatus: '0',
//       installmentDate: '
//     },
//     {
//       docId: '100010362500000032',
//       vsno: '2',
//       installmentAmt: '5000.0000000',
//       receiveAmt: '5000.0000000',
//       isStatus: '2',
//       installmentDate: ' '
//     },
//     {
//       docId: '100010362500000032',
//       vsno: '3',
//       installmentAmt: '5000.0000000',
//       receiveAmt: '5000.0000000',
//       isStatus: '2',
//       installmentDate: ' '
//     },
//     {
//       docId: '100010362500000032',
//       vsno: '4',
//       installmentAmt: '5000.0000000',
//       receiveAmt: '5000.0000000',
//       isStatus: '2',
//       installmentDate: ' '
//     }
//   ],
//   modifyReasonMdlDTO: null,
//   uname: 'SA',
//   uentDt: '2026-01-22 17:22:43.77',
//   vprefix: '25',
//   vType: '36',
//   vDate: null
// };

// export const mockModifyReasons: ModifyReason[] = [
//   { name: 'System Activity', code: '100010001' },
//   { name: 'Correction', code: '100010002' },
//   { name: 'By Mistake', code: '100010003' },
//   { name: 'Aise Hi', code: '100010004' },
//   { name: 'Shree Raghunath Jee Jane!', code: '100010005' },
// ];

// export const mockModifyReasonDetails: ModifyReasonDetail[] = [
//   {
//     keyCode: null,
//     keyValue: null,
//     docId: '100010362500000028',
//     v_SNo: null,
//     mode: 'Delete',
//     modifyReason: 'Correction',
//     remark: 'aise hi mera dimaag kharab tha samjhe',
//     dateTime: '21-Jan-2026/17:53:34',
//     userName: 'SA',
//     siteSName: 'Head office [DDP]'
//   },
//   {
//     keyCode: null,
//     keyValue: null,
//     docId: '100010362500000028',
//     v_SNo: null,
//     mode: 'Edit',
//     modifyReason: 'Correction',
//     remark: 'aise Hi',
//     dateTime: '21-Jan-2026/16:10:17',
//     userName: 'SA',
//     siteSName: 'Head office [DDP]'
//   },
//   {
//     keyCode: null,
//     keyValue: null,
//     docId: '100010362500000028',
//     v_SNo: null,
//     mode: 'Edit',
//     modifyReason: 'Correction',
//     remark: 'aise Hi',
//     dateTime: '21-Jan-2026/16:05:05',
//     userName: 'SA',
//     siteSName: 'Head office [DDP]'
//   },
//   {
//     keyCode: null,
//     keyValue: null,
//     docId: '100010362500000028',
//     v_SNo: null,
//     mode: 'New',
//     modifyReason: 'System Activity',
//     remark: '',
//     dateTime: '21-Jan-2026/15:48:21',
//     userName: 'SA',
//     siteSName: 'Head office [DDP]'
//   }
// ];