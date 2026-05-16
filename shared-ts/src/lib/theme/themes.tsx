import { createTheme } from '@mui/material/styles';

export const lightTheme = createTheme({
  palette: {
    mode: 'light',
    primary: {
      main: '#334E58',
    },
    background: {
      default: '#f7f5f5',
      paper: '#F9F9F9',
    },
    text: {
      primary: '#0D0D0D',
      secondary: '#ffffff',      
      disabled: '#bdbdbd',
    },
  },
});

export const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#444444',
    },
    background: {
      default: '#212121',
      paper: '#171717',
      
    },
    text: {
      primary: '#ffffff',
      secondary: '#0D0D0D',
      disabled: '#888888',
    },
  },
});
