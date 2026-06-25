import { createTheme } from '@mui/material/styles';

export const theme = createTheme({
  palette: {
    primary: {
      main: '#114232',
      light: '#1c5e49',
      dark: '#0a2a20',
      contrastText: '#ffffff',
    },
    secondary: {
      main: '#F7C566',
      light: '#fade9b',
      dark: '#c4953c',
      contrastText: '#000000',
    },
  },
  typography: {
    fontFamily: [
      'Inter',
      'system-ui',
      '-apple-system',
      'BlinkMacSystemFont',
      '"Segoe UI"',
      'Roboto',
      '"Helvetica Neue"',
      'Arial',
      'sans-serif',
    ].join(','),
  },
});

export default theme;
