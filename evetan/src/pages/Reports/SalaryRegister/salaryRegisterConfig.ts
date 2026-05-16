// pages/SalaryRegister/salaryRegisterConfig.ts
import TableViewIcon from '@mui/icons-material/TableView';
import type { BaseReportConfig } from '@dataman-erp/shared-ts';
import {
  getSalaryRegisterSiteInfo,
  getSalaryRegisterDepartment,
  getSalaryRegisterEmployee,
  getEmployeeTypeMast,
  getGroupOptions,
  downloadSalaryRegisterExcel,
  PAY_MODE_OPTIONS,
  JOB_TYPE_OPTIONS,
  getGroupBy,
} from '../../../services/SalaryRegisterApis/api';
import dayjs from 'dayjs';

export const salaryRegisterBaseConfig: BaseReportConfig = {
  // ← directly BaseReportConfig
  title: 'Salary Register',
  // titleIcon: MonetizationOnIcon,

  filters: [
    {
      key: 'fromDate',
      caption: 'From Date',
      type: 'MonthYear',
      mandatory: true,
    },
    {
      key: 'payMode',
      caption: 'Payment Mode',
      type: 'Help',
    },
    {
      key: 'jobType',
      caption: 'Job Type',
      type: 'Select',
    },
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
      key: 'employee',
      caption: 'Employee',
      type: 'Select',
      getCode: (raw) => String(raw.employeecode),
      getName: (raw) => raw.employeename,
    },
    {
      key: 'group1',
      caption: 'Group 1',
      type: 'Help',
      getCode: (raw) => String(raw.groupKey),
      getName: (raw) => raw.groupBy,
    },
    {
      key: 'group2',
      caption: 'Group 2',
      type: 'Help',
      getCode: (raw) => String(raw.groupKey),
      getName: (raw) => raw.groupBy,
    },
  ],

  mandatoryKeys: ['fromDate', 'site'],

  fetchOptions: {
    site: (cfg) => getSalaryRegisterSiteInfo(cfg),
    department: (cfg) => getSalaryRegisterDepartment(cfg),
    employee: (cfg) => getSalaryRegisterEmployee(cfg),
    employeeType: (cfg) => getEmployeeTypeMast(cfg),
    group1: (cfg) => getGroupBy(cfg),
    group2: (cfg) => getGroupBy(cfg),
    payMode: () => Promise.resolve(PAY_MODE_OPTIONS),
    jobType: () => Promise.resolve(JOB_TYPE_OPTIONS),
  },

  crossExcludeOptions: {
    group1: 'group2',
    group2: 'group1',
  },

  exportButtons: [
    {
      type: 'excel',
      label: 'Excel',
      icon: TableViewIcon,
      color: '#2e7d32',
      // In salaryRegisterConfig.ts exportButtons handler:
      handler: async (payload, cfg) => {
        // console.log('payload', payload);

        // fromDate: text as DD/MMM/YYYY, tag as YYYY/MM/DD
        const fromRaw = payload.fromDate?.text;
        if (fromRaw) {
          const d = dayjs(fromRaw, 'DD/MM/YYYY');
          if (d.isValid()) {
            payload.fromDate.text = d.format('DD/MMM/YYYY'); // e.g. 01/Mar/2026
            payload.fromDate.tag = d.format('YYYY/MM/DD'); // e.g. 2026/03/01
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

        await downloadSalaryRegisterExcel(payload, cfg);
      },

    },
  ],

  dateRangeMaxDays: undefined,
};
