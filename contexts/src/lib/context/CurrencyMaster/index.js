// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const CurrencyMasterContext = createContext();

export const CurrencyMasterProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    name: '',
    countryLocale: '',
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <CurrencyMasterContext.Provider value={{ formData, setFormData }}>
      {children}
    </CurrencyMasterContext.Provider>
  );
};

// Hook for easy access
export const useCurrencyMasterContext = () => useContext(CurrencyMasterContext);
