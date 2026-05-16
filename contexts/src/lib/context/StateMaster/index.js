// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const StateMasterContext = createContext();

export const StateMasterProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    name: '',
    numericCode: '',
    textCode: '',
    isUT: '0',
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <StateMasterContext.Provider value={{ formData, setFormData }}>
      {children}
    </StateMasterContext.Provider>
  );
};

// Hook for easy access
export const useStateMasterContext = () => useContext(StateMasterContext);
