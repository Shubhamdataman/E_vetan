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
      ternary: '#ffffff',
    },
    text: {
      primary: '#0D0D0D',
      secondary: '#ffffff',
      ternary: '#ffffff',
      fourth: '#777777',
      disabled: '#bdbdbd',
    },
    custom: {
      border: '#777777',
      placeholder: '#666666',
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
      ternary: '#303030',
    },
    text: {
      primary: '#ffffff',
      secondary: '#0D0D0D',
      ternary: '#ffffff',
      fourth: '#dddddd',         // Lighter for dark mode
      disabled: '#888888',
    },
    custom: {
      border: '#bbbbbb',
      placeholder: '#aaaaaa',
    },
  },
});
