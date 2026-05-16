// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const LeaveEntryContext = createContext();

export const LeaveEntryProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    employeeName: null,
    employeeType: '',
    designation: '',
    department: '',
    typeOfLeave: null,
    fromDate: '',
    toDate: '',
    noOfDays: '',
    remarks: '',
    presentValue: '',
    fhSh: '',
    preparedInfo: null,
    modifiedInfo: null,
    statusCode: null
  });

  return (
    <LeaveEntryContext.Provider value={{ formData, setFormData }}>
      {children}
    </LeaveEntryContext.Provider>
  );
};

// Hook for easy access
export const useLeaveEntryContext = () => useContext(LeaveEntryContext);
