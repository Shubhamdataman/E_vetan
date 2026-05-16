// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const ShiftMasterContext = createContext();

export const ShiftMasterProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    name: '',
    manualCode: '',
    firstHalfStartTime: '',
    firstHalfEndTime: '',
    secondHalfStartTime: '',
    secondHalfEndTime: '',
    isActive: '1',
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <ShiftMasterContext.Provider value={{ formData, setFormData }}>
      {children}
    </ShiftMasterContext.Provider>
  );
};

// Hook for easy access
export const useShiftMasterContext = () => useContext(ShiftMasterContext);
