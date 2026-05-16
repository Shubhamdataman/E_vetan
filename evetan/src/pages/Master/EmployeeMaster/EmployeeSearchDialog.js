import { Dialog, DialogContent, DialogTitle, Paper, Table, TableBody, TableCell, TableContainer, TableHead, TableRow } from "@mui/material";


// --- Initial Data and Options ---
const MOCK_EMPLOYEES = [
  {
    employeeId: '10',
    name: 'Mrs. Employee (10)',
    displayName: 'Employee (10)',
    loginId: 'INDIA',
    gender: 'Female',
    maritalStatus: 'Married',
    religion: 'Hindu',
    employeeType: 'Employee',
    jobType: 'Employee',
    designation: 'Worker',
    department: 'Production Floor (RaiDa)',
    fatherName: '',
    spouse: 'SATISH CHANDRA',
    dateOfBirth: '01-Jan-1973',
    annivDate: '',
    joiningDate: '01-Dec-2016',
    resignationDate: '',
    manualCode: '10',
    biometricCode: 'SBN0000242',
    bloodGroup: '',
    pan: '',
    aadhaarNo: '543166745939',
    bankAccountNo: '543166745939',
    pfAccountNo: '101016165658',
    permanentAddress: 'US LOKIAGAR UNNAO-209801',
    temporaryAddress: '65 LOKIAGAR UNNAO-209801',
    city: 'MUJRAWAN, UNNAO',
    pinCode: '209801',
    country: 'INDIA',
    licenseNo: '',
    licenseExpiry: '',
    passportNo: '',
    passportIssueDate: '',
    passportExpiryDate: '',
    passportIssuePlace: '',
    qualification: '',
    isApplyTDS: false,
    outTimeRequired: false,
    remark: 'RAIL BAZAR KAHPUR',
    active: true,
    dailyBasis: true,
    perDaySalary: 2500,
    phoneNo: '',
    email: '',
  },
];

// --- Employee Search Dialog ---
export const EmployeeSearchDialog = ({ open, onClose, onSelect }) => {
  return (
    <Dialog open={open} onClose={onClose} maxWidth="sm" fullWidth>
      <DialogTitle sx={{ bgcolor: 'primary.main', color: 'white' }}>
        Select Employee
      </DialogTitle>
      <DialogContent sx={{ p: 0 }}>
        <TableContainer component={Paper} elevation={0}>
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow
                sx={{ '& th': { fontWeight: 'bold', bgcolor: '#f5f5f5' } }}
              >
                <TableCell>ID</TableCell>
                <TableCell>Name</TableCell>
                <TableCell>Designation</TableCell>
                <TableCell>Department</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {MOCK_EMPLOYEES.map((employee) => (
                <TableRow
                  key={employee.employeeId}
                  hover
                  onClick={() => onSelect(employee)}
                  sx={{ cursor: 'pointer', '&:hover': { bgcolor: '#e0f7fa' } }}
                >
                  <TableCell>{employee.employeeId}</TableCell>
                  <TableCell>{employee.name}</TableCell>
                  <TableCell>{employee.designation}</TableCell>
                  <TableCell>{employee.department}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </DialogContent>
    </Dialog>
  );
};