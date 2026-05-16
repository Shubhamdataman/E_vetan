// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const MonthlyAttendanceContext = createContext();

export const MonthlyAttendanceProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    department: null,
    monthYear: null,
    attendanceDate: '',
    employeeName: null,
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <MonthlyAttendanceContext.Provider value={{ formData, setFormData }}>
      {children}
    </MonthlyAttendanceContext.Provider>
  );
};

// Hook for easy access
export const useMonthlyAttendanceContext = () =>
  useContext(MonthlyAttendanceContext);
