// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const CityMasterContext = createContext();

export const CityMasterProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    cityName: '',
    district: '',
    state: '',
    country: '',
    stdCode: '',
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <CityMasterContext.Provider value={{ formData, setFormData }}>
      {children}
    </CityMasterContext.Provider>
  );
};

// Hook for easy access
export const useCityMasterContext = () => useContext(CityMasterContext);
