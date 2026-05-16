import { createTheme, Theme } from '@mui/material';

/* ===========================
   Theme
=========================== */
export const theme: Theme = createTheme({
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
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          textTransform: 'none',
          margin: '0 4px',
        },
      },
    },

    MuiInputLabel: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },

    MuiFormLabel: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },

    MuiTypography: {
      styleOverrides: {
        root: {
          textTransform: 'none',
        },
      },
    },

    MuiTab: {
      styleOverrides: {
        root: {
          minWidth: 'auto',
          textTransform: 'none',
        },
      },
    },
  },
});

/* ===========================
   Common Types
=========================== */
export interface Option<T = string | number> {
  name: string;
  code: T;
}

export interface CityOption {
  citycode: number;
  cityname: string;
  countrycode: number | null;
  countryname: string | null;
  statename: string | null;
  statecode: number | null;
}

/* ===========================
   Options
=========================== */
export const yesNoOptions: Option<string>[] = [
  { name: 'Yes', code: '1' },
  { name: 'No', code: '0' },
];

export const deptOptions: Option<string>[] = [
  { name: 'Production', code: 'Production' },
  { name: 'Support', code: 'Support' },
];

export const cityOptions: CityOption[] = [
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
