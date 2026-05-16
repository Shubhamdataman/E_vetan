// import NxWelcome from './nx-welcome';
// export function App() {
//   return (
//     <div>
//       <NxWelcome title="evetan" />
//     </div>
//   );
// }
// export default App;



import { DmContextProvider, ThemeModeProvider } from '@dataman-erp/shared';
import { ThemeProvider, AuthContextProvider } from '@dataman-erp/shared-ts';
import { ToastContainer } from 'react-toastify';
import AppRoutes from '../routes/AppRoutes';
import { Toaster } from 'react-hot-toast';

export function App() {
  return (
    <ThemeProvider>
      <ThemeModeProvider>
        <AuthContextProvider>
          <DmContextProvider>
            {/* <AttendenceStatusMasterProvider> */}
            <ToastContainer />
            <Toaster />
            <AppRoutes />
            {/* </AttendenceStatusMasterProvider> */}
          </DmContextProvider>
        </AuthContextProvider>
      </ThemeModeProvider>
    </ThemeProvider>
  );
}
export default App;
