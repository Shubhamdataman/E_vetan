// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const DepartmentMasterContext = createContext();

export const DepartmentMasterProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    name: '',
    manualCode: '',
    shortName: '',
    isActiveTag: '1',
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <DepartmentMasterContext.Provider value={{ formData, setFormData }}>
      {children}
    </DepartmentMasterContext.Provider>
  );
};

// Hook for easy access
export const useDepartmentMasterContext = () =>
  useContext(DepartmentMasterContext);
