import { createTheme } from '@mui/material/styles';

// Yes/No options interface
export interface YesNoOption {
  name: string;
  code: number;
}

// Create the theme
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
          textTransform: 'none', // This fixes the label uppercase issue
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
          textTransform: 'none', // Add this if tabs are also uppercase
        },
      },
    },
  },
});

// Yes/No options array with proper typing
export const yesNoOptions: YesNoOption[] = [
  {
    name: 'Yes',
    code: 1,
  },
  {
    name: 'No',
    code: 0,
  },
];