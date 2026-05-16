// pages/EmployeeRegister/EmployeeRegister.tsx
import { ReportFilterPage } from '@dataman-erp/shared-ts';
import { employeeRegisterConfig } from './employeeRegisterSlice';
import { Provider } from 'react-redux';
import employeeRegisterStore from './store';

const EmployeeRegister = () => {
  return (
    <Provider store={employeeRegisterStore}>
      <ReportFilterPage
        config={employeeRegisterConfig}
        rootSelector={(state: any) => state.employeeRegister}
      />
    </Provider>
  );
};

export default EmployeeRegister;
