// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const EnvironmentContext = createContext();

export const EnvironmentProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    siteCode: '',
    documentheader: '',
    documentfooter: '',

    //help(yes,no)
    ismanualattendance: '',
    isdailyattendance: '',
    ispresentonrestday: '',
    ispresentonholiday: '',
    ismannualot: '',

    inearlyminutes: '',
    inlateminutes: '',
    outearlyminutes: '',
    maxothours: '',
    othoursequalsmaxot: '',

    preparedInfo: null,
    modifiedInfo: null,
  });

  const [formErrors, setFormErrors] = useState({});
  return (
    <EnvironmentContext.Provider
      value={{ formData, setFormData, formErrors, setFormErrors }}
    >
      {children}
    </EnvironmentContext.Provider>
  );
};

// Hook for easy access
export const useEnvironmentContext = () => useContext(EnvironmentContext);
