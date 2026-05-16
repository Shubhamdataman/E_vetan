import { Box, Skeleton } from '@mui/material';
import { Suspense } from 'react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import ProtectedRoute from './ProtectedRoute';
import { Provider } from 'react-redux';
import { empStore } from '@dataman-erp/redux_states';
import {
  bankStore,
  loanAdvanceStore,
  professionalTaxParameterStore,
  salaryAdvanceCollectionStore,
  salaryProcessStore,
} from '@dataman-erp/redux_states_ts';
import Login from '../pages/Login';
import EmployeeMaster from '../pages/Master/EmployeeMaster';
import EmployeeTypeMaster from '../pages/Master/EmployeeTypeMaster';

import BankAccountDetail from '../pages/Master/BankAccountDetail';
import LoanAdvance from '../pages/Transaction/LoanAdvance/index';
import MasterTabs from '../pages/Master/MasterTabs';
import SalaryAdvanceCollection from '../pages/Transaction/SalaryAdvanceCollection';
import LeaveYearEndProcessing from '../pages/Transaction/LeaveYearEndProcessing';
import LeaveEntry from '../pages/Master/LeaveEntry';
import ProfessionalTaxParameter from '../pages/Master/ProfessionalTaxParameter/index';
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
import EmployeeRegister from '../pages/Reports/EmployeeRegister';
import SalaryProcess from '../pages/Transaction/SalaryProcess';
import Payslip from '../pages/Reports/Payslip';
import LeaveApproval from '../pages/Transaction/LeaveApproval';
import leaveApprovalStore from '../pages/Transaction/LeaveApproval/store';
// import ReportFilterPanel from '../pages/Reports/ReportFilterPanel';
import AttendanceRegister from '../pages/Reports/AttendanceRegister';
import SalaryRegister from '../pages/Reports/SalaryRegister';
export default function AppRoutes() {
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
      <BrowserRouter>
        <Routes>
          <Route index element={<Login />} />
          <Route path="/EmployeeRegister" element={<EmployeeRegister />} />
          <Route element={<ProtectedRoute />}>
            <Route
              path="/EmployeeMaster"
              element={
                <Provider store={empStore}>
                  <EmployeeMaster />
                </Provider>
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
              path="/Loan"
              element={
                <Provider store={loanAdvanceStore}>
                  <LoanAdvance />
                </Provider>
              }
            />
            <Route
              path="/salary-advance-collection"
              element={
                <Provider store={salaryAdvanceCollectionStore}>
                  <SalaryAdvanceCollection />
                </Provider>
              }
            />
            <Route
              path="/employeeTypeMaster"
              element={<EmployeeTypeMaster />}
            />
            <Route
              path="/LeaveYearEndProcessing"
              element={<LeaveYearEndProcessing />}
            />
            <Route path="/Leave" element={<LeaveEntry />} />
            <Route
              path="/ProfessionalTaxParameter"
              element={
                <Provider store={professionalTaxParameterStore}>
                  <ProfessionalTaxParameter />
                </Provider>
              }
            />
            <Route
              path="/master"
              element={
                <EnvironmentProvider>
                  <TourEntryProvider>
                    <StateMasterProvider>
                      <ShiftMasterProvider>
                        <MonthlyAttendanceProvider>
                          <LeaveEntryProvider>
                            <HolidayMasterProvider>
                              <EmployeeTypeProvider>
                                <DesignationMasterProvider>
                                  <DepartmentMasterProvider>
                                    <DailyAttendanceProvider>
                                      <CurrencyMasterProvider>
                                        <CountryMasterProvider>
                                          <AttendenceStatusMasterProvider>
                                            <CityMasterProvider>
                                              <EnviroSettingCompanyProvider>
                                                <MasterTabs />
                                              </EnviroSettingCompanyProvider>
                                            </CityMasterProvider>
                                          </AttendenceStatusMasterProvider>
                                        </CountryMasterProvider>
                                      </CurrencyMasterProvider>
                                    </DailyAttendanceProvider>
                                  </DepartmentMasterProvider>
                                </DesignationMasterProvider>
                              </EmployeeTypeProvider>
                            </HolidayMasterProvider>
                          </LeaveEntryProvider>
                        </MonthlyAttendanceProvider>
                      </ShiftMasterProvider>
                    </StateMasterProvider>
                  </TourEntryProvider>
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
              path="/LeaveApproval"
              element={
                <Provider store={leaveApprovalStore}>
                  <LeaveApproval />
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
          </Route>
        </Routes>
      </BrowserRouter>
    </Suspense>
  );
}
