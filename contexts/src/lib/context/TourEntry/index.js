// GstContext.js
import React, { createContext, useState, useContext } from 'react';

const TourEntryContext = createContext();

export const TourEntryProvider = ({ children }) => {
  const [formData, setFormData] = useState({
    employeeName: '',
    employeeType: '',
    department: '',
    placeToVisit: '',
    city: '',
    fromDate: '',
    toDate: '',
    noOfDays: '',
    purpose: '',
    preparedInfo: null,
    modifiedInfo: null,
  });

  return (
    <TourEntryContext.Provider value={{ formData, setFormData }}>
      {children}
    </TourEntryContext.Provider>
  );
};

// Hook for easy access
export const useTourEntryContext = () => useContext(TourEntryContext);
