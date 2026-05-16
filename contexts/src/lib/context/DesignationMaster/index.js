// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const DesignationMasterContext = createContext();

export const DesignationMasterProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    name: '',
    shortName: '',
    levelNo: '',
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <DesignationMasterContext.Provider value={{ formData, setFormData }}>
      {children}
    </DesignationMasterContext.Provider>
  );
};

// Hook for easy access
export const useDesignationMasterContext = () =>
  useContext(DesignationMasterContext);
