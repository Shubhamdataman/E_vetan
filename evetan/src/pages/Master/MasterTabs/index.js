import { useState } from 'react';
import { Tabs, Tab, Box } from '@mui/material';
import { loanAdvStore } from '@dataman-erp/redux_states';
import { bankStore, salaryProcessStore } from '@dataman-erp/redux_states_ts';

import CityMaster from '../CityMaster';
import StateMaster from '../StateMaster';
import CountryMaster from '../CountryMaster';
import CurrencyMaster from '../CurrencyMaster';
import AttendanceStatusMaster from '../AttendanceStatusMaster';
import EmployeeMaster from '../EmployeeMaster';
import HolidayMaster from '../HolidayMaster';
import LeaveEntry from '../LeaveEntry';
import TourEntry from '../TourEntry';
import DailyAttendanceEntry from '../DailyAttendanceEntry';
import EmployeeTypeMaster from '../EmployeeTypeMaster';
import DesignationMaster from '../DesignationMaster';
import DepartmentMaster from '../DepartmentMaster';
import ShiftMaster from '../ShiftMaster';
import { Provider } from 'react-redux';
import LoanAdvance from '../../Transaction/LoanAdvance/index';
import BankAccountDetail from '../../Master/BankAccountDetail/index';
import MonthlyAttendanceEntry from '../MonthlyAttendanceEntry';
import EnviroCompany from '../../Admin/EnviroCompany';
import Environment from '../../Admin/Environment';
import SalaryProcess from '../../Transaction/SalaryProcess';
//done
export default function MasterTabs() {
  const [tab, setTab] = useState(0);

  const handleChange = (event, newValue) => {
    setTab(newValue);
  };

  return (
    <Box sx={{ width: '100%', p: 2 }}>
      <Tabs
        value={tab}
        onChange={handleChange}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        sx={{
          '& .MuiTab-root': { color: 'black' }, // Normal text color
          '& .Mui-selected': { color: 'blue !important' }, // Selected tab color
        }}
      >
        <Tab label="Environment" />
        <Tab label="Enviro Company" />
        <Tab label="Monthly Attendance " />
        <Tab label="Daily Attendance " />
        <Tab label="Leave Entry" />
        <Tab label="Tour Entry" />
        <Tab label="State Master" />
        <Tab label="Holiday Master" />
        <Tab label="Currency Master" />
        <Tab label="City Master" />
        <Tab label="Employee Master" />
        <Tab label="Attendance Status" />
        <Tab label="Employee Type Master" />
        <Tab label="Designation Master" />
        <Tab label="Department Master" />
        <Tab label="Country Master" />
        <Tab label="Shift master" />
        <Tab label="Loan Advance" />
        <Tab label="Bank Account Detail" />
        <Tab label="Salary Process" />
      </Tabs>

      <Box sx={{ mt: 2 }}>
        {tab === 0 && <Environment />}
        {tab === 1 && <EnviroCompany />}
        {tab === 2 && <MonthlyAttendanceEntry />}
        {tab === 3 && <DailyAttendanceEntry />}
        {tab === 4 && <LeaveEntry />}
        {tab === 5 && <TourEntry />}
        {tab === 6 && <StateMaster />}
        {tab === 7 && <HolidayMaster />}
        {tab === 8 && <CurrencyMaster />}
        {tab === 9 && <CityMaster />}
        {tab === 10 && <EmployeeMaster />}
        {tab === 11 && <AttendanceStatusMaster />}
        {tab === 12 && <EmployeeTypeMaster />}
        {tab === 13 && <DesignationMaster />}
        {tab === 14 && <DepartmentMaster />}
        {tab === 15 && <CountryMaster />}
        {tab === 16 && <ShiftMaster />}
        {tab === 17 && (
          <Provider store={loanAdvStore}>
            {' '}
            <LoanAdvance />{' '}
          </Provider>
        )}
        {tab === 18 && (
          <Provider store={bankStore}>
            {' '}
            <BankAccountDetail />{' '}
          </Provider>
        )}
        {tab === 19 && (
          <Provider store={salaryProcessStore}>
            {' '}
            <SalaryProcess />{' '}
          </Provider>
        )}
      </Box>
    </Box>
  );
}
