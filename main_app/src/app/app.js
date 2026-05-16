// import theme from "@my-theme/theme";
import { ToastContainer } from 'react-toastify';
// import { AuthContextProvider } from '../context/AuthContext';
import {
  ThemeModeProvider,
  DmContextProvider,
  // AuthContextProvider,
} from '@dataman-erp/shared';

import {AuthContextProvider, ThemeProvider} from '@dataman-erp/shared-ts'
import AppRoutes from '../routes/AppRoutes';
export function App() {
  document.title = 'DATAMAN ERP';
  return (
    <ThemeProvider>
    <ThemeModeProvider>
      <DmContextProvider>
        <AuthContextProvider>
              <ToastContainer />
              <AppRoutes />
        </AuthContextProvider>
      </DmContextProvider>
    </ThemeModeProvider>
    </ThemeProvider>
  );
}
export default App;
