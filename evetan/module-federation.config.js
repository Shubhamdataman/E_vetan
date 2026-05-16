module.exports = {
  name: 'evetan',
  exposes: {
    './Module': './src/remote-entry.js',
    './DashboardMenu': './src/components/DashboardMenu',
    './EmployeeMaster': './src/pages/Master/EmployeeMaster',
    './BankAccountDetail': './src/pages/Master/BankAccountDetail',
    './CityMaster': './src/pages/Master/CityMaster',
    './CurrencyMaster': './src/pages/Master/CurrencyMaster',
    './StateMaster': './src/pages/Master/StateMaster',
    './HolidayMaster': './src/pages/Master/HolidayMaster',
    './DesignationMaster': './src/pages/Master/DesignationMaster',
    './DepartmentMaster': './src/pages/Master/DepartmentMaster',
    './TourEntry': './src/pages/Master/TourEntry',
    './LeaveEntry': './src/pages/Master/LeaveEntry',
    './LoanAdvance': './src/pages/Transaction/LoanAdvance',
    './CountryMaster': './src/pages/Master/CountryMaster',
    './AttendanceStatusMaster': './src/pages/Master/AttendanceStatusMaster',
    './DailyAttendanceEntry': './src/pages/Master/DailyAttendanceEntry',
    './ShiftMaster': './src/pages/Master/ShiftMaster',
    './EmployeeTypeMaster': './src/pages/Master/EmployeeTypeMaster',
    './MonthlyAttendanceEntry': './src/pages/Master/MonthlyAttendanceEntry',
    './SalaryAdvanceCollection':
      './src/pages/Transaction/SalaryAdvanceCollection',
    './EnviroCompany': './src/pages/Admin/EnviroCompany',
    './LeaveYearEndProcessing':
      './src/pages/Transaction/LeaveYearEndProcessing',
    './ProfessionalTaxParameter': './src/pages/Master/ProfessionalTaxParameter',
    './Environment': './src/pages/Admin/Environment',
    './SalaryProcess': './src/pages/Transaction/SalaryProcess',
    './AttendanceRegister': './src/pages/Reports/AttendanceRegister',
    './SalaryRegister': './src/pages/Reports/SalaryRegister',
    './Payslip': './src/pages/Reports/Payslip',
    './LeaveApproval': './src/pages/Transaction/LeaveApproval',
    './EmployeeRegister': './src/pages/Reports/EmployeeRegister',

  },
  shared: (libraryName, defaultConfig) => {
    if (libraryName === 'react' || libraryName === 'react-dom') {
      return {
        ...defaultConfig,
        singleton: true,
        eager: true,
        requiredVersion: '18.3.1',
        strictVersion: false,
      };
    }
    return defaultConfig;
  },
};
