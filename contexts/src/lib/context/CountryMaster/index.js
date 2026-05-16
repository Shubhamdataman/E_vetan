// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const CountryMasterContext = createContext();

export const CountryMasterProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    name: '',
    isdCode: '',
    gstCode: '',
    currency: null,
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <CountryMasterContext.Provider value={{ formData, setFormData }}>
      {children}
    </CountryMasterContext.Provider>
  );
};

// Hook for easy access
export const useCountryMasterContext = () => useContext(CountryMasterContext);
