// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const DailyAttendanceContext = createContext();

export const DailyAttendanceProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    department: null,
    date: '',
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <DailyAttendanceContext.Provider value={{ formData, setFormData }}>
      {children}
    </DailyAttendanceContext.Provider>
  );
};

// Hook for easy access
export const useDailyAttendanceContext = () =>
  useContext(DailyAttendanceContext);
