// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const EnviroSettingCompanyContext = createContext();

export const EnviroSettingCompanyProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    //general
    AGDepartment: null,
    AGEmployee: null,
    active: '',
    statutoryMonthDays: '',
    leaveYear: '',
    seniorCitizenAge: '',
    shiftHours: '',

    //salary
    otherAllowances1: '',
    otherAllowances2: '',
    otherAllowances3: '',
    otherAllowances4: '',
    otherAllowances5: '',
    deductionInfo1: '',
    deductionInfo2: '',

    //pf
    pfbasic: '',
    pfemployeeper: '',
    pfemployerper: '',
    epsemployerper: '',
    esipay: '',
    esiemployeeper: '',
    esiemployerper: '',
    esiapplydate: '',
    esicontributionperiod1: '',
    esicontributionperiod2: '',

    preparedInfo: null,
    modifiedInfo: null,
  });
  const [formErrors, setFormErrors] = useState({});

  return (
    <EnviroSettingCompanyContext.Provider
      value={{ formData, setFormData, formErrors, setFormErrors }}
    >
      {children}
    </EnviroSettingCompanyContext.Provider>
  );
};

// Hook for easy access
export const useEnviroSettingCompanyContext = () =>
  useContext(EnviroSettingCompanyContext);
