// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const HolidayMasterContext = createContext();

export const HolidayMasterProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    name: '',
    displayName: '',
    holidayDate: '',
    active: '1',
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <HolidayMasterContext.Provider value={{ formData, setFormData }}>
      {children}
    </HolidayMasterContext.Provider>
  );
};

// Hook for easy access
export const useHolidayMasterContext = () => useContext(HolidayMasterContext);
