// pages/SalaryRegister/SalaryRegister.tsx
import { ReportFilterPage } from '@dataman-erp/shared-ts';
import { salaryRegisterConfig } from './salaryRegisterSlice';
import { Provider } from 'react-redux';
import salaryRegisterStore from './store';

const SalaryRegister = () => {
  return (
    <Provider store={salaryRegisterStore}>
      <ReportFilterPage
        config={salaryRegisterConfig}
        rootSelector={(state: any) => state.salaryRegister}
      />
    </Provider>
  );
};

export default SalaryRegister;
