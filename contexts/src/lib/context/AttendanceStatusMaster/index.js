// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const AttendenceStatusMasterContext = createContext();

export const AttendenceStatusMasterProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    name: '',
    manualCode: '',
    type: '',
    leaveNature: '',
    presentValue: '',
    absentValue: '',
    leaveValue: '',
    isActive: '1',

    sharedPreparedBy: '',
    sharedPreparedDate: '',
    sharedModifyDate: '',
    sharedModifiedBy: '',
  });

  return (
    <AttendenceStatusMasterContext.Provider value={{ formData, setFormData }}>
      {children}
    </AttendenceStatusMasterContext.Provider>
  );
};

// Hook for easy access
export const useAttendenceStatusMasterContext = () =>
  useContext(AttendenceStatusMasterContext);
