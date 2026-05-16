import { createContext, useContext, useState } from 'react';
const AuthContext = createContext();

export const useAuthContext = () => useContext(AuthContext);

export const AuthContextProvider = ({ children }) => {
  const [authData, setAuthData] = useState({
    loginResponse: {},
    pcsData: {},
  });
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [token, setToken] = useState(null);

  const [lstPLTs, setlstPLTs] = useState([]);

  const [lstCompanys, setLstCompanys] = useState([]);

  const [lstSites, setLstSites] = useState([]);

  const [selectedPLT, setSelectedPLT] = useState(lstPLTs[0]);
  const [selectedYear, setSelectedYear] = useState(lstCompanys[0]);
  const [selectedSite, setSelectedSite] = useState(null);

  return (
    <AuthContext.Provider
      value={{
        authData,
        setAuthData,
        lstPLTs,
        setlstPLTs,
        lstCompanys,
        setLstCompanys,
        lstSites,
        setLstSites,
        token,
        setToken,
        selectedPLT,
        setSelectedPLT,
        selectedYear,
        setSelectedYear,
        selectedSite,
        setSelectedSite,
        isAuthenticated,
        setIsAuthenticated
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};
