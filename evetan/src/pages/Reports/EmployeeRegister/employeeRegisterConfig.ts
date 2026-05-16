// pages/EmployeeRegister/employeeRegisterConfig.ts
import TableViewIcon from '@mui/icons-material/TableView';
import { showToast, type BaseReportConfig } from '@dataman-erp/shared-ts';
import {
  getEmployeeRegisterSiteInfo,
  getEmployeeRegisterDepartment,
  getEmployeeTypeMast,
  getDesignation,
  downloadEmployeeRegisterExcel,
  JOB_TYPE_OPTIONS,
  YES_NO_OPTIONS,
  REPORT_TYPE_OPTIONS,
} from '../../../services/EmployeeRegisterApis/api';
import dayjs from 'dayjs';

export const employeeRegisterBaseConfig: BaseReportConfig = {
  // ← directly BaseReportConfig
  title: 'Employee Register',
  // titleIcon: MonetizationOnIcon,

  filters: [
    {
      key: 'site',
      caption: 'Site',
      type: 'Select',
      mandatory: true,
      getCode: (raw) => String(raw.sitecode),
      getName: (raw) => raw.sitename,
    },
    {
      key: 'department',
      caption: 'Department',
      type: 'Select',
      getCode: (raw) => String(raw.departmentcode),
      getName: (raw) => raw.departmentname,
    },
    {
      key: 'employeeType',
      caption: 'Employee Type',
      type: 'Select',
      getCode: (raw) => String(raw.code),
      getName: (raw) => raw.name,
    },
    {
      key: 'designation',
      caption: 'Designation',
      type: 'Select',
      getCode: (raw) => String(raw.code),
      getName: (raw) => raw.name,
    },
    {
      key: 'jobType',
      caption: 'Job Type',
      type: 'Select',
    },
    {
      key: 'fromDate',
      caption: 'From Date',
      type: 'Date',
      mandatory: true,
    },
    {
      key: 'toDate',
      caption: 'To Date',
      type: 'Date',
      // mandatory: true,
    },
    {
      key: 'reportType',
      caption: 'Report Type',
      type: 'Select',
      getCode: (raw) => String(raw.code),
      getName: (raw) => raw.name,
    },
    {
      key: 'dailyWages',
      caption: 'Daily Wages',
      type: 'Help',
    },
  ],

  mandatoryKeys: ['site'],
  fetchOptions: {
    site: (cfg) => getEmployeeRegisterSiteInfo(cfg),
    department: (cfg) => getEmployeeRegisterDepartment(cfg),
    employeeType: (cfg) => getEmployeeTypeMast(cfg),
    designation: (cfg) => getDesignation(cfg),
    jobType: () => Promise.resolve(JOB_TYPE_OPTIONS),
    dailyWages: () => Promise.resolve(YES_NO_OPTIONS),
    reportType: () => Promise.resolve(REPORT_TYPE_OPTIONS),
  },
  exportButtons: [
    {
      type: 'excel',
      label: 'Excel',
      icon: TableViewIcon,
      color: '#2e7d32',
      // In employeeRegisterConfig.ts exportButtons handler:
      handler: async (payload, cfg) => {
        const fromRaw = payload.fromDate?.text;
        const toRaw = payload.toDate?.text;

        if (fromRaw) {
          const d = dayjs(fromRaw);
          const to = dayjs(toRaw);

          if (!d.isValid()) {
            showToast('error', 'Invalid From Date format.');
            return;
          }
          if (to && to.isValid() && d.isAfter(to)) {
            showToast('error', 'From Date cannot be greater than To Date.');
            return;
          }
          payload.fromDate.text = d.format('DD/MMM/YYYY');
          payload.fromDate.tag = d.format('YYYY/MM/DD');
          if (to && to.isValid()) {
            payload.toDate.text = to.format('DD/MMM/YYYY');
            payload.toDate.tag = to.format('YYYY/MM/DD');
          }
        }

        // group1 & group2: text = current tag value, tag = ""
        if (payload.group1) {
          payload.group1.text = payload.group1.tag;
          payload.group1.tag = '';
        }

        if (payload.group2) {
          payload.group2.text = payload.group2.tag;
          payload.group2.tag = '';
        }

        await downloadEmployeeRegisterExcel(payload, cfg);
      },
    },
  ],

  dateRangeMaxDays: undefined,
};
