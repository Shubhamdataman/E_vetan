import {
  Backdrop,
  Box,
  Button,
  Chip,
  CircularProgress,
  Container,
  CssBaseline,
  Grid,
  Paper,
  ThemeProvider,
  Typography,
} from '@mui/material';
import {
  PDFViewer,
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Image,
} from '@react-pdf/renderer';
import React, { useState } from 'react';
import PayslipAppBar from './PayslipAppBar';
import { theme } from '../../Master/EmployeeMaster/utils';
import { LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import {
  convertDateToUnixTimestamp,
  DmAutocomplete,
  DmTextfield,
} from '@dataman-erp/shared';
import SectionHeader from '../../Master/LeaveEntry/SectionHeader';
import { usePayslipContext } from '@dataman-erp/contexts';
import {
  fetchPayslipData,
  getEmployeesApi,
} from '../../../services/PayslipApis/api';
import { showToast, useAuthContext } from '@dataman-erp/shared-ts';
import { Visibility } from '@mui/icons-material';
import logo from '../../../assets/dataman_logo.png';
import dayjs from 'dayjs';
import StatusModal from './StatusModal';
const Payslip = () => {
  const { token } = useAuthContext();
  const [statusModalOpen, setStatusModalOpen] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');
  const showStatusModal = (message) => {
    setStatusMessage(message);
    setStatusModalOpen(true);
  };
  const handleModalClose = () => {
    setStatusModalOpen(false);
  };

  const config = {
    headers: {
      Authorization: token,
    },
  };
  // const { formData, setFormData, formErrors, setFormErrors } =
  //   usePayslipContext();
  const [formData, setFormData] = useState({
    employeeName: null,
    month: null,
  });
  console.log('Form->', formData);

  const isFillAttendanceDisabled = !formData?.month || !formData.employeeName;
  const [loading, setLoading] = useState(false);
  const [payslipData, setPayslipData] = useState(null);
  const [showPDF, setShowPDF] = useState(false);
  const [employee, setEmployees] = useState([]);

  const handleShow = async () => {
    if (!formData.month || !formData.employeeName) return;
    const fromDate = formData.month?.fromDate.format('YYYY-MM-DD');
    const toDate = formData.month?.toDate.format('YYYY-MM-DD');
    console.log('from', fromDate, toDate);
    const params = {
      fromDate: convertDateToUnixTimestamp(fromDate),
      toDate: convertDateToUnixTimestamp(toDate),
      employeeCode: formData?.employeeName?.employeecode,
    };
    console.log('--FD--', params);
    setLoading(true);
    try {
      const res = await fetchPayslipData(params, config);
      console.log('res', res);
      if (res?.data?.status === 'success') {
        setPayslipData(res?.data?.data);
        setShowPDF(true);
        const firstSuccess = res?.data?.info?.[0];
        const message = firstSuccess
          ? `${firstSuccess.description}`
          : 'PaySlip Generated';
        showToast('success', message);
      }
      if (res?.data?.status === 'fail') {
        const firstError = res?.data?.error?.[0];

        const message = firstError
          ? `${firstError.code} - ${firstError.description}`
          : 'Something went wrong';

        showStatusModal(`${message}`);
      }
    } catch (error) {
      console.log('error', error);
      showToast('error', 'Internal Server Error');
    } finally {
      setLoading(false);
    }
  };
  function numToWords(n) {
    const ones = [
      '',
      'One',
      'Two',
      'Three',
      'Four',
      'Five',
      'Six',
      'Seven',
      'Eight',
      'Nine',
      'Ten',
      'Eleven',
      'Twelve',
      'Thirteen',
      'Fourteen',
      'Fifteen',
      'Sixteen',
      'Seventeen',
      'Eighteen',
      'Nineteen',
    ];
    const tens = [
      '',
      '',
      'Twenty',
      'Thirty',
      'Forty',
      'Fifty',
      'Sixty',
      'Seventy',
      'Eighty',
      'Ninety',
    ];
    if (n === 0) return 'Zero';
    function helper(num) {
      if (num === 0) return '';
      if (num < 20) return ones[num] + ' ';
      if (num < 100)
        return (
          tens[Math.floor(num / 10)] +
          (num % 10 ? ' ' + ones[num % 10] : '') +
          ' '
        );
      if (num < 1000)
        return ones[Math.floor(num / 100)] + ' Hundred ' + helper(num % 100);
      if (num < 100000)
        return (
          helper(Math.floor(num / 1000)) + 'Thousand ' + helper(num % 1000)
        );
      if (num < 10000000)
        return (
          helper(Math.floor(num / 100000)) + 'Lakh ' + helper(num % 100000)
        );
      return (
        helper(Math.floor(num / 10000000)) + 'Crore ' + helper(num % 10000000)
      );
    }
    return helper(n).trim();
  }
  function PayslipPDF({ data }) {
    const leftInfoRows = [
      ['Employee Code', data?.employeecode],
      ['Employee Name', data?.employeename],
      ['Dt. of Joining', data?.doj],
      ['Designation', data?.designation],
      ['Department', data?.departName],
      ['Bank Name', data?.bankname],
      ['Bank Acc.No.', data?.bankacno],
    ];

    const rightInfoRows = [
      ['Location', data?.location],
      ['PAN No.', data?.panno],
      ['PF Account No.', data?.pfacno],
      ['UAN No', data?.uan],
      ['Salary Days', data?.sdays],
      ['Absent Days', data?.adays],
      ['Present Days', data?.pdays],
    ];
    const pdfStyles = StyleSheet.create({
      page: {
        padding: 30,
        fontFamily: 'Helvetica',
        fontSize: 9,
        backgroundColor: '#fff',
      },
      header: {
        borderWidth: 1.5,
        borderColor: '#1a237e',
        padding: 10,
        marginBottom: 8,
        flexDirection: 'row',
        justifyContent: 'space-between',
        alignItems: 'center',
      },
      companyName: {
        fontSize: 14,
        fontFamily: 'Helvetica-Bold',
        color: '#1a237e',
        letterSpacing: 0.5,
      },

      companyAddr: {
        fontSize: 8,
        color: '#555',
        marginTop: 2,
      },

      payslipTitle: {
        fontSize: 14,
        fontFamily: 'Helvetica-Bold',
        color: '#e53935',
      },

      payslipMonth: {
        fontSize: 10,
        marginTop: 3,
        color: '#333',
        fontFamily: 'Helvetica-Bold',
      },
      infoGrid: { flexDirection: 'row', gap: 12, marginBottom: 8 },
      infoBox: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#c5cae9',
        borderRadius: 4,
        padding: 8,
      },
      infoRow: { flexDirection: 'row', marginBottom: 3 },
      infoLabel: { fontFamily: 'Helvetica-Bold', width: 90, color: '#333' },
      infoValue: { flex: 1, color: '#111' },
      tableContainer: {
        flexDirection: 'row',
        gap: 10,
        alignItems: 'flex-start',
      },
      tableBox: {
        flex: 1,
        borderWidth: 1,
        borderColor: '#c5cae9',
        borderRadius: 4,
      },
      tableHeader: {
        flexDirection: 'row',
        backgroundColor: '#1a237e',
        padding: '5 8',
        marginBottom: 0,
      },
      tableHeaderText: {
        fontFamily: 'Helvetica-Bold',
        color: '#fff',
        fontSize: 8.5,
      },
      tableRow: {
        flexDirection: 'row',
        padding: '4 8',
        borderBottomWidth: 0.5,
        borderBottomColor: '#e8eaf6',
      },
      tableRowAlt: { backgroundColor: '#f5f5ff' },
      col1: { flex: 2 },
      col2: { flex: 1, textAlign: 'right' },
      col3: { flex: 1, textAlign: 'right' },
      col4: { flex: 2, marginLeft: 20 },
      col5: { flex: 1, textAlign: 'right' },
      totalsRow: {
        flexDirection: 'row',
        padding: '5 8',
        backgroundColor: '#e8eaf6',
        borderTopWidth: 1,
        borderTopColor: '#9fa8da',
      },
      totalsText: { fontFamily: 'Helvetica-Bold', fontSize: 9 },
      netPayBox: {
        borderWidth: 1.5,
        borderColor: '#1a237e',
        borderRadius: 6,
        padding: 10,
        marginTop: 10,
        flexDirection: 'row',
        alignItems: 'center',
        backgroundColor: '#f4f6ff', // light premium bg
      },

      netPayLabel: {
        fontFamily: 'Helvetica-Bold',
        fontSize: 11,
        color: '#1a237e',
        letterSpacing: 0.5,
      },

      netPayAmount: {
        fontFamily: 'Helvetica-Bold',
        fontSize: 16, // bigger = highlight
        color: '#2e7d32', // green = positive salary feel
      },

      inWords: {
        fontSize: 8,
        color: '#555',
        marginTop: 3,
        fontStyle: 'italic',
      },
      footer: {
        marginTop: 16,
        borderTopWidth: 0.5,
        borderTopColor: '#c5cae9',
        paddingTop: 6,
        flexDirection: 'row',
        justifyContent: 'space-between',
        fontSize: 8,
        color: '#777',
      },
    });
    return (
      <Document>
        <Page size="A4" style={pdfStyles.page}>
          {/* Header */}
          <View style={pdfStyles.header}>
            {/* LEFT - Logo + Company Info */}
            <View
              style={{ flex: 2, flexDirection: 'row', alignItems: 'center' }}
            >
              {/* Logo */}
              <Image
                src={logo}
                style={{ width: 40, height: 40, marginRight: 8 }}
              />

              {/* Company Info */}
              <View>
                <Text style={pdfStyles.companyName}>
                  DATAMAN COMPUTER SYSTEM PVT. LTD.
                </Text>
                <Text style={pdfStyles.companyAddr}>
                  Civil Lines, Near Green Park Chauraha
                </Text>
                <Text style={pdfStyles.companyAddr}>
                  Kanpur - 208001, Uttar Pradesh
                </Text>
              </View>
            </View>

            {/* RIGHT - Payslip Info */}
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text style={pdfStyles.payslipTitle}>PAY SLIP</Text>

              <Text style={pdfStyles.payslipMonth}>
                {formData?.month
                  ? formData?.month?.value?.format('MMMM YYYY')
                  : ''}
              </Text>
            </View>
          </View>

          {/* Divider Line */}
          <View
            style={{
              borderBottomWidth: 1,
              borderBottomColor: '#1a237e',
              marginBottom: 8,
            }}
          />

          <View style={pdfStyles.infoGrid}>
            <View style={pdfStyles.infoBox}>
              {leftInfoRows.map(([l, v]) => (
                <View key={l} style={pdfStyles.infoRow}>
                  <Text style={pdfStyles.infoLabel}>{l}</Text>
                  <Text style={pdfStyles.infoValue}>: {v}</Text>
                </View>
              ))}
            </View>
            <View style={pdfStyles.infoBox}>
              {rightInfoRows.map(([l, v]) => (
                <View key={l} style={pdfStyles.infoRow}>
                  <Text style={pdfStyles.infoLabel}>{l}</Text>
                  <Text style={pdfStyles.infoValue}>: {v}</Text>
                </View>
              ))}
            </View>
          </View>

          <View style={pdfStyles.tableContainer}>
            {/* LEFT TABLE - Earnings */}
            <View style={pdfStyles.tableBox}>
              <View style={pdfStyles.tableHeader}>
                <Text style={[pdfStyles.tableHeaderText, { flex: 2 }]}>
                  Earnings
                </Text>
                <Text
                  style={[
                    pdfStyles.tableHeaderText,
                    { flex: 1, textAlign: 'right' },
                  ]}
                >
                  Gross
                </Text>
                <Text
                  style={[
                    pdfStyles.tableHeaderText,
                    { flex: 1, textAlign: 'right' },
                  ]}
                >
                  Actual
                </Text>
              </View>

              {/* Static Row - Basic Pay */}
              <View style={pdfStyles.tableRow}>
                <Text style={{ flex: 2 }}>Basic Pay</Text>
                <Text style={{ flex: 1, textAlign: 'right' }}>
                  {Number(data?.mastbasicpay || 0).toFixed(2)}
                </Text>
                <Text style={{ flex: 1, textAlign: 'right' }}>
                  {Number(data?.basicpay || 0).toFixed(2)}
                </Text>
              </View>

              {/* <View style={pdfStyles.tableRow}>
                <Text style={{ flex: 2 }}>AGP</Text>
                <Text style={{ flex: 1, textAlign: 'right' }}>
                  {Number(data?.mastagp || 0).toFixed(2)}
                </Text>
                <Text style={{ flex: 1, textAlign: 'right' }}>
                  {Number(data?.agp || 0).toFixed(2)}
                </Text>
              </View>
              <View style={pdfStyles.tableRow}>
                <Text style={{ flex: 2 }}>Basic DA Merger</Text>
                <Text style={{ flex: 1, textAlign: 'right' }}>
                  {Number(data?.mastbasicdamerger || 0).toFixed(2)}
                </Text>
                <Text style={{ flex: 1, textAlign: 'right' }}>
                  {Number(data?.basicdamerger || 0).toFixed(2)}
                </Text>
              </View> */}
              {Number(data?.agp) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>AGP</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastagp || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.agp || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              {Number(data?.basicdamerger) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Basic DA Merger</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastbasicdamerger || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.basicdamerger || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              <View style={pdfStyles.tableRow}>
                <Text style={[pdfStyles.totalsText, { flex: 2 }]}>
                  Effective Basic
                </Text>
                <Text style={{ flex: 1, textAlign: 'right' }}>
                  {Number(data?.masteffectivebasic || 0).toFixed(2)}
                </Text>
                <Text style={{ flex: 1, textAlign: 'right' }}>
                  {Number(data?.effectivebasic || 0).toFixed(2)}
                </Text>
              </View>
              {Number(data?.daamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Dearness Allowance (DA)</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastdaamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.daamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              {Number(data?.hraamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>House Rent Allowance (HRA)</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.masthraamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.hraamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              {Number(data?.conveyanceallowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Conveyance Allowance</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastconveyanceallowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.conveyanceallowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              {Number(data?.medicalallowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Medical Allowance</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastmedicalallowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.medicalallowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.educationallowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Education Allowance</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.masteducationallowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.educationallowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.cityallowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>City Allowance</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastcityallowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.cityallowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.specialallowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Special Allowance</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastspecialallowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.specialallowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.dressallowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Dress Allowance</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastdressallowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.dressallowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.helperallowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Helper Allowance</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.masthelperallowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.helperallowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.other1allowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>{data?.other1allowcaption}</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastother1allowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.other1allowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.other2allowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>{data?.other2allowcaption}</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastother2allowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.other2allowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.other3allowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>{data?.other3allowcaption}</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastother3allowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.other3allowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.other4allowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>{data?.other4allowcaption}</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastother4allowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.other4allowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              {Number(data?.other5allowamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>{data?.other5allowcaption}</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.mastother5allowamt || 0).toFixed(2)}
                  </Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.other5allowamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.otamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>OT</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>-</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.otamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              <View style={pdfStyles.totalsRow}>
                <Text style={[pdfStyles.totalsText, { flex: 2 }]}>Total</Text>
                <Text
                  style={[
                    pdfStyles.totalsText,
                    { flex: 1, textAlign: 'right' },
                  ]}
                >
                  {Number(data?.mastgrosssalary || 0).toFixed(2)}
                </Text>
                <Text
                  style={[
                    pdfStyles.totalsText,
                    { flex: 1, textAlign: 'right' },
                  ]}
                >
                  {Number(data?.salarybeforeded || 0).toFixed(2)}
                </Text>
              </View>
            </View>

            {/* RIGHT TABLE - Deductions */}
            <View style={pdfStyles.tableBox}>
              <View style={pdfStyles.tableHeader}>
                <Text style={[pdfStyles.tableHeaderText, { flex: 2 }]}>
                  Deductions
                </Text>
                <Text
                  style={[
                    pdfStyles.tableHeaderText,
                    { flex: 1, textAlign: 'right' },
                  ]}
                >
                  Amount
                </Text>
              </View>
              {Number(data?.epfemployeeamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>PF</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.epfemployeeamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              {Number(data?.esiemployeeamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>ESI (Employee)</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.esiemployeeamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              {Number(data?.tdsamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>TDS</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.tdsamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.other1dedamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>{data?.other1dedcaption}</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.other1dedamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              {Number(data?.other2dedamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>{data?.other2dedcaption}</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.other2dedamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {Number(data?.dedsalaryadvance) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Salary Advance Deduction</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.dedsalaryadvance || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              {Number(data?.lateamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Late Deduction</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.lateamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}
              {Number(data?.proftaxamt) > 0 && (
                <View style={pdfStyles.tableRow}>
                  <Text style={{ flex: 2 }}>Professional Tax Deduction</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(data?.proftaxamt || 0).toFixed(2)}
                  </Text>
                </View>
              )}

              {/* {data?.otherDeductions?.map((item, index) => (
                <View
                  key={index}
                  style={[
                    pdfStyles.tableRow,
                    index % 2 === 0 && pdfStyles.tableRowAlt, // optional alternate row color
                  ]}
                >
                  <Text style={{ flex: 2 }}>{item.caption}</Text>
                  <Text style={{ flex: 1, textAlign: 'right' }}>
                    {Number(item.amount).toFixed(2)}
                  </Text>
                </View>
              ))} */}
              <View style={pdfStyles.totalsRow}>
                <Text style={[pdfStyles.totalsText, { flex: 2 }]}>
                  Total Deductions
                </Text>
                <Text
                  style={[
                    pdfStyles.totalsText,
                    { flex: 1, textAlign: 'right' },
                  ]}
                >
                  {(
                    Number(data?.totaldedamt || 0) +
                    Number(data?.dedsalaryadvance || 0)
                  ).toFixed(2)}
                </Text>
              </View>
            </View>
          </View>

          <View style={pdfStyles.netPayBox}>
            {/* LEFT - Label + Words */}
            <View style={{ flex: 2 }}>
              <Text style={pdfStyles.netPayLabel}>NET PAY</Text>

              <Text style={pdfStyles.inWords}>
                (In Words) {numToWords(data?.netsalary)} Only
              </Text>
            </View>

            {/* RIGHT - Amount */}
            <View style={{ flex: 1, alignItems: 'flex-end' }}>
              <Text style={pdfStyles.netPayAmount}>
                {Number(data?.netsalary || 0).toLocaleString('en-IN', {
                  minimumFractionDigits: 2,
                })}
              </Text>
            </View>
          </View>

          <View style={pdfStyles.footer}>
            <Text>
              This is a computer generated payslip and does not require
              signature.
            </Text>
            <Text>Generated on {new Date().toLocaleString('en-IN')}</Text>
          </View>
        </Page>
      </Document>
    );
  }
  // ── PDF Viewer Page ──────────────────────────────────────────────────────────
  if (showPDF && payslipData) {
    return (
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <Box
          sx={{
            height: '100vh',
            display: 'flex',
            flexDirection: 'column',
            background: '#1a237e',
          }}
        >
          {/* Top bar */}
          <Box
            sx={{
              px: 3,
              py: 1.5,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              background: '#0d1554',
            }}
          >
            <Button
              variant="outlined"
              size="small"
              onClick={() => setShowPDF(false)}
              sx={{
                color: '#fff',
                borderColor: 'rgba(255,255,255,0.4)',
                '&:hover': { borderColor: '#fff' },
              }}
            >
              ← Back
            </Button>
            <Typography
              sx={{
                color: '#fff',
                fontWeight: 700,
                fontFamily: "'Outfit',sans-serif",
                fontSize: 15,
              }}
            >
              Payslip — {formData?.employeeName?.employeename}—{' '}
              {formData?.month
                ? formData?.month?.value?.format('MMM-YYYY')
                : ''}
            </Typography>
            <Chip
              label={payslipData?.employeecode}
              size="small"
              sx={{
                ml: 'auto',
                background: '#e53935',
                color: '#fff',
                fontWeight: 700,
              }}
            />
          </Box>

          {/* PDF Viewer */}
          <Box sx={{ flex: 1 }}>
            <PDFViewer width="100%" height="100%" style={{ border: 'none' }}>
              <PayslipPDF data={payslipData} />
            </PDFViewer>
          </Box>
        </Box>
      </ThemeProvider>
    );
  }

  const getEmp = async () => {
    try {
      const config = {
        headers: {
          Authorization: token,
        },
      };
      const response = await getEmployeesApi(config);
      setEmployees(response?.data?.data || []);
    } catch (error) {
      console.log('error', error);
      showToast('error', 'Failed to fetch employees');
    }
  };
  const handleAutocompleteChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
  };
  const getLastMonths = (count = 3) => {
    const current = dayjs();
    const months = [];

    for (let i = 1; i <= count; i++) {
      const m = current.subtract(i, 'month');

      months.push({
        label: m.format('MMM YYYY'), // Feb 2026
        value: m, // full dayjs object
        fromDate: m.startOf('month'),
        toDate: m.endOf('month'),
      });
    }

    return months;
  };

  const monthOptions = getLastMonths(3);
  return (
    <ThemeProvider theme={theme}>
      <CssBaseline />
      <Box sx={{ flexGrow: 1, backgroundColor: '#ECF0F1', minHeight: '100vh' }}>
        <PayslipAppBar title="Payslip" />
        <Container maxWidth="lg" sx={{ mt: 2, pb: 2 }}>
          <Paper elevation={4} sx={{ borderRadius: 2 }}>
            <Box
              sx={{
                p: { xs: 1.5, sm: 2 },
                bgcolor: 'white',
                borderRadius: 2,
              }}
            >
              <Backdrop open={loading} sx={{ color: '#000', zIndex: 10 }}>
                <CircularProgress color="inherit" size="6rem" />
              </Backdrop>
              <LocalizationProvider dateAdapter={AdapterDayjs}>
                <Paper
                  elevation={1}
                  sx={{
                    p: 2,
                    // mb: 3,
                    borderRadius: 2,
                    // border: '1px solid #d0d7de',
                    backgroundColor: '#f9fbfc',
                    border: '1px solid #b0bec5',
                    elevation: 3,
                  }}
                >
                  <SectionHeader title="View & Download Payslip" />
                  <Grid container spacing={2} alignItems="center">
                    <Grid item xs={12} sm={6} md={3}>
                      <DmAutocomplete
                        required
                        options={monthOptions}
                        size="small"
                        getOptionLabel={(option) => option.label}
                        value={formData.month}
                        onChange={(e, newValue) => {
                          setFormData((prev) => ({
                            ...prev,
                            month: newValue,
                          }));
                        }}
                        fullWidth
                        renderInput={(params) => (
                          <DmTextfield
                            {...params}
                            label="Month / Year"
                            placeholder="Select Month"
                          />
                        )}
                      />
                    </Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <DmAutocomplete
                        required
                        options={employee || []}
                        size="small"
                        onOpen={getEmp}
                        getOptionLabel={(option) => option.employeename}
                        value={formData.employeeName}
                        onChange={(event, newValue) => {
                          handleAutocompleteChange('employeeName', newValue);
                        }}
                        fullWidth
                        renderInput={(params) => (
                          <DmTextfield
                            {...params}
                            required
                            label="Employee Name"
                            placeholder="Search Employees name.."
                            sx={{
                              // bgcolor: '#fff',
                              borderRadius: '10px',
                            }}
                          />
                        )}
                      />
                    </Grid>

                    <Grid item xs={12} sm={6} md={3}></Grid>
                    <Grid item xs={12} sm={6} md={3}>
                      <Button
                        fullWidth
                        variant="contained"
                        startIcon={<Visibility />}
                        disabled={isFillAttendanceDisabled}
                        onClick={handleShow}
                        sx={{
                          height: 40,
                          borderRadius: 2,

                          bgcolor: isFillAttendanceDisabled
                            ? '#a6becaff'
                            : '#0B3C5D',
                          color: isFillAttendanceDisabled ? '#fff' : '#ffffff',

                          '&:hover': {
                            bgcolor: isFillAttendanceDisabled
                              ? '#d6e0e7'
                              : '#092f48',
                          },

                          '&.Mui-disabled': {
                            bgcolor: '#a6becaff',
                            color: '#000',
                          },
                        }}
                      >
                        {loading ? 'Fetching Payslip...' : 'Show Payslip'}
                      </Button>
                    </Grid>
                  </Grid>
                </Paper>
              </LocalizationProvider>
            </Box>
          </Paper>
        </Container>
      </Box>
      <StatusModal
        formdata={formData}
        open={statusModalOpen}
        message={statusMessage}
        onClose={handleModalClose}
      />
    </ThemeProvider>
  );
};

export default Payslip;
