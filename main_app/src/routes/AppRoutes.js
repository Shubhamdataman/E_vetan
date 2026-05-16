import { Box, Skeleton } from '@mui/material';
import { lazy, Suspense, useEffect, useState } from 'react';
import { Route, Routes } from 'react-router-dom';
import DmLayout from '../DmLayout';
import FinancialYear from '../pages/FinancialYear';
import SiteName from '../pages/SiteName';
import CompanyName from '../pages/CompanyName';
import Demo from '../pages/Demo';
import ProtectedRoute from './ProtectedRoute';
import { loadRemote } from '../utils/loadRemote';
import { Provider } from 'react-redux';
import { empStore } from '@dataman-erp/redux_states';
import {
  bankStore,
  loanAdvanceStore,
  professionalTaxParameterStore,
  salaryAdvanceCollectionStore,
  salaryProcessStore,
  // salaryRegisterStore,
  // attendanceRegisterStore,
} from '@dataman-erp/redux_states_ts';
import {
  AttendenceStatusMasterProvider,
  CityMasterProvider,
  CountryMasterProvider,
  CurrencyMasterProvider,
  DailyAttendanceProvider,
  DepartmentMasterProvider,
  DesignationMasterProvider,
  EmployeeTypeProvider,
  EnvironmentProvider,
  EnviroSettingCompanyProvider,
  HolidayMasterProvider,
  LeaveEntryProvider,
  MonthlyAttendanceProvider,
  ShiftMasterProvider,
  StateMasterProvider,
  TourEntryProvider,
} from '@dataman-erp/contexts';
import ChangePassword from '../authentication/ChangePassword';

export default function AppRoutes() {
  const Login = lazy(() => import('../authentication/Login'));
  const [moduleLoaded, setModuleLoaded] = useState(false);

  useEffect(() => {
    loadRemote('evetan', '/evetan/remoteEntry.js')
      .then(() => setModuleLoaded(true))
      .catch((err) => {
        console.error('Failed to load evetan remote', err);
      });
  }, []);
  const loadComponent = (scope, module) => {
    return async () => {
      await __webpack_init_sharing__('default');
      const container = window[scope];
      await container.init(__webpack_share_scopes__.default);
      const factory = await window[scope].get(module);
      const Module = factory();
      return Module;
    };
  };
  const EVETAN = lazy(() => import('evetan/Module'));
  const EmployeeMaster = lazy(loadComponent('evetan', './EmployeeMaster'));
  const BankAccountDetail = lazy(
    loadComponent('evetan', './BankAccountDetail')
  );
  const HolidayMaster = lazy(loadComponent('evetan', './HolidayMaster'));
  const DesignationMaster = lazy(
    loadComponent('evetan', './DesignationMaster')
  );
  const DepartmentMaster = lazy(loadComponent('evetan', './DepartmentMaster'));
  const CityMaster = lazy(loadComponent('evetan', './CityMaster'));
  const StateMaster = lazy(loadComponent('evetan', './StateMaster'));
  const CountryMaster = lazy(loadComponent('evetan', './CountryMaster'));
  const CurrencyMaster = lazy(loadComponent('evetan', './CurrencyMaster'));
  const AttendanceStatusMaster = lazy(
    loadComponent('evetan', './AttendanceStatusMaster')
  );
  const TourEntry = lazy(loadComponent('evetan', './TourEntry'));
  const LeaveEntry = lazy(loadComponent('evetan', './LeaveEntry'));
  const DailyAttendanceEntry = lazy(
    loadComponent('evetan', './DailyAttendanceEntry')
  );
  const MonthlyAttendanceEntry = lazy(
    loadComponent('evetan', './MonthlyAttendanceEntry')
  );
  const LoanAdvance = lazy(loadComponent('evetan', './LoanAdvance'));
  const SalaryAdvanceCollection = lazy(
    loadComponent('evetan', './SalaryAdvanceCollection')
  );
  const ShiftMaster = lazy(loadComponent('evetan', './ShiftMaster'));
  const EmployeeTypeMaster = lazy(
    loadComponent('evetan', './EmployeeTypeMaster')
  );
  const EnviroCompany = lazy(loadComponent('evetan', './EnviroCompany'));
  const LeaveYearEndProcessing = lazy(
    loadComponent('evetan', './LeaveYearEndProcessing')
  );
  const ProfessionalTaxParameter = lazy(
    loadComponent('evetan', './ProfessionalTaxParameter')
  );
  const Environment = lazy(loadComponent('evetan', './Environment'));
  const SalaryProcess = lazy(loadComponent('evetan', './SalaryProcess'));
  const AttendanceRegister = lazy(
    loadComponent('evetan', './AttendanceRegister')
  );
  const SalaryRegister = lazy(loadComponent('evetan', './SalaryRegister'));
  const Payslip = lazy(loadComponent('evetan', './Payslip'));
  const EmployeeRegister = lazy(loadComponent('evetan', './EmployeeRegister'));


  const FallbackSkeleton = () => (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-around',
        alignItems: 'center',
        padding: 2,
        backgroundColor: '#f4f6f8',
      }}
    >
      <Skeleton
        variant="rectangular"
        animation="wave"
        width="90%"
        height="20%"
      />
      <Skeleton
        variant="rectangular"
        animation="wave"
        width="90%"
        height="20%"
      />
      <Skeleton
        variant="rectangular"
        animation="wave"
        width="90%"
        height="20%"
      />
      <Skeleton
        variant="rectangular"
        animation="wave"
        width="90%"
        height="20%"
      />
    </Box>
  );
  return (
    <Suspense fallback={<FallbackSkeleton />}>
      <Routes>
        <Route index element={<Login />} />
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/user" element={<Demo />} />
          <Route path="/company-name" element={<CompanyName />} />
          <Route path="/site-name" element={<SiteName />} />
          <Route path="/financial-year" element={<FinancialYear />} />
          <Route path="/" element={<DmLayout />}>
            <Route path="/evetan" element={<EVETAN />} />
            <Route path="/change-password" element={<ChangePassword />} />
            <Route
              path="/EmployeeMaster"
              element={
                moduleLoaded ? (
                  <Provider store={empStore}>
                    <EmployeeMaster />
                  </Provider>
                ) : (
                  <div>Loading EVETAN Module...</div>
                )
              }
            />
            <Route
              path="/BankAccountDetail"
              element={
                <Provider store={bankStore}>
                  <BankAccountDetail />
                </Provider>
              }
            />

            <Route
              path="/CurrencyMaster"
              element={
                <CurrencyMasterProvider>
                  <CurrencyMaster />
                </CurrencyMasterProvider>
              }
            />
            <Route
              path="/DesignationMaster"
              element={
                <DesignationMasterProvider>
                  <DesignationMaster />
                </DesignationMasterProvider>
              }
            />
            <Route
              path="/DepartmentMaster"
              element={
                <DepartmentMasterProvider>
                  <DepartmentMaster />
                </DepartmentMasterProvider>
              }
            />
            <Route
              path="/CityMaster"
              element={
                <CityMasterProvider>
                  <CityMaster />
                </CityMasterProvider>
              }
            />
            <Route
              path="/StateMaster"
              element={
                <StateMasterProvider>
                  <StateMaster />
                </StateMasterProvider>
              }
            />
            <Route
              path="/CountryMaster"
              element={
                <CountryMasterProvider>
                  <CountryMaster />
                </CountryMasterProvider>
              }
            />
            <Route
              path="/AttendanceStatusMaster"
              element={
                <AttendenceStatusMasterProvider>
                  <AttendanceStatusMaster />
                </AttendenceStatusMasterProvider>
              }
            />
            <Route
              path="/HolidayMaster"
              element={
                <HolidayMasterProvider>
                  <HolidayMaster />
                </HolidayMasterProvider>
              }
            />

            <Route
              path="/Tour"
              element={
                <TourEntryProvider>
                  <TourEntry />
                </TourEntryProvider>
              }
            />
            <Route
              path="/Leave"
              element={
                <LeaveEntryProvider>
                  <LeaveEntry />
                </LeaveEntryProvider>
              }
            />

            <Route
              path="/DailyAttendance"
              element={
                <DailyAttendanceProvider>
                  <DailyAttendanceEntry />
                </DailyAttendanceProvider>
              }
            />
            <Route
              path="/MonthlyAttendance"
              element={
                <MonthlyAttendanceProvider>
                  <MonthlyAttendanceEntry />
                </MonthlyAttendanceProvider>
              }
            />
            <Route
              path="/SalaryAdvance"
              element={
                <Provider store={loanAdvanceStore}>
                  <LoanAdvance />
                </Provider>
              }
            />
            <Route
              path="/SalaryAdvanceCollection"
              element={
                <Provider store={salaryAdvanceCollectionStore}>
                  <SalaryAdvanceCollection />
                </Provider>
              }
            />
            <Route
              path="/ShiftMaster"
              element={
                <ShiftMasterProvider>
                  <ShiftMaster />
                </ShiftMasterProvider>
              }
            />
            <Route
              path="/employeeTypeMaster"
              element={
                <EmployeeTypeProvider>
                  <EmployeeTypeMaster />
                </EmployeeTypeProvider>
              }
            />
            <Route
              path="/EnvironmentSetting(Company)"
              element={
                <EnviroSettingCompanyProvider>
                  <EnviroCompany />
                </EnviroSettingCompanyProvider>
              }
            />
            <Route
              path="/LeaveYearEndProcessing"
              element={<LeaveYearEndProcessing />}
            />
            <Route
              path="/ProfessionalTaxParameter"
              element={
                <Provider store={professionalTaxParameterStore}>
                  <ProfessionalTaxParameter />
                </Provider>
              }
            />
            <Route
              path="/EnvironmentSetting"
              element={
                <EnvironmentProvider>
                  <Environment />
                </EnvironmentProvider>
              }
            />
            <Route
              path="/SalaryProcess"
              element={
                <Provider store={salaryProcessStore}>
                  <SalaryProcess />
                </Provider>
              }
            />
            <Route
              path="/AttendanceRegister"
              element={
                // <Provider store={attendanceRegisterStore}>
                <AttendanceRegister />
                // </Provider>
              }
            />
            <Route path="/Payslip" element={<Payslip />} />
            <Route
              path="/SalaryRegister"
              element={
                // <Provider store={salaryRegisterStore}>
                <SalaryRegister />
                // </Provider>
              }
            />
            <Route path="/EmployeeRegister" element={<EmployeeRegister />} />

          </Route>
        </Route>
      </Routes>
    </Suspense>
  );
}
