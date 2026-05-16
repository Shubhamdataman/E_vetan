// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const EmployeeTypeContext = createContext();

export const EmployeeTypeProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    name: '',
    printSerialNo: '',
    isActive: '1',
    preparedInfo: '',
    modifiedInfo: '',
  });

  return (
    <EmployeeTypeContext.Provider value={{ formData, setFormData }}>
      {children}
    </EmployeeTypeContext.Provider>
  );
};

// Hook for easy access
export const useEmployeeTypeContext = () => useContext(EmployeeTypeContext);
