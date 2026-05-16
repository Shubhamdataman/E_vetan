import { createTheme } from '@mui/material';

// export const theme = createTheme({
//   palette: {
//     primary: {
//       main: '#2C3E50',
//     },
//     secondary: {
//       main: '#27AE60',
//     },
//     success: {
//       main: '#2ECC71',
//     },
//     warning: {
//       main: '#F39C12',
//     },
//   },
//   components: {
//     MuiButton: {
//       styleOverrides: {
//         root: {
//           textTransform: 'none',
//           margin: '0 4px',
//         },
//       },
//     },
//     MuiTab: {
//       styleOverrides: {
//         root: {
//           minWidth: 'auto',
//         },
//       },
//     },
//   },
// });
// theme.js
export const theme = createTheme({
  palette: {
    primary: {
      main: '#2C3E50',
    },
    secondary: {
      main: '#27AE60',
    },
    success: {
      main: '#2ECC71',
    },
    warning: {
      main: '#F39C12',
    },
    error: {
      main: '#d32f2f', // Add error color to palette
    },
  },
  components: {
    // Fix for Button text transformation
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          margin: '0 4px',
        },
      },
    },

    // Fix for TextField/InputLabel text transformation
    MuiInputLabel: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },

    // Fix for FormLabel (used in Radio, Checkbox, etc.)
    MuiFormLabel: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },

    // Fix for Typography if needed
    MuiTypography: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },

    // Tab styles
    MuiTab: {
      styleOverrides: {
        root: {
          minWidth: 'auto',
          textTransform: 'none',
        },
      },
    },

    // Add error styles to components
    MuiOutlinedInput: {
      styleOverrides: {
        root: {
          '&.Mui-error': {
            '& .MuiOutlinedInput-notchedOutline': {
              borderColor: '#d32f2f',
              borderWidth: 2,
            },
          },
        },
      },
    },
  },
});

export const yesNoOptions = [
  {
    name: 'Yes',
    code: "1",
  },
  {
    name: 'No',
    code: "0",
  },
];

export const statusOptions = [
  {
    name: 'Yes',
    code: "1",
  },
  {
    name: 'No',
    code: "0",
  },
  {
    name: 'Draft',
    code: "2",
  },
];

export const deptOptions = [
  { name: 'Production', code: 'Production' },
  { name: 'Support', code: 'Support' },
];

export const cityOptions = [
  {
    citycode: 100010001,
    cityname: 'Kanpur Nagar',
    countrycode: null,
    countryname: null,
    statename: null,
    statecode: null,
  },
  {
    citycode: 100010002,
    cityname: 'LUCKNOW',
    countrycode: null,
    countryname: null,
    statename: null,
    statecode: null,
  },
];
