// shared-ts/lib/auth-context.ts
import { createContext, useContext, useState, ReactNode } from 'react';

// Define the types
export interface LoginResponse {
  accessToken?: string;
  refreshToken?: string;
  userId?: string;
  userName?: string;
  [key: string]: any; // For any other properties
}

export interface PcsData {
  companyId?: string;
  companyName?: string;
  [key: string]: any;
}

export interface AuthData {
  loginResponse: LoginResponse;
  pcsData: PcsData;
}

export interface PLT {
  id: string;
  name: string;
  [key: string]: any;
}

export interface Company {
  id: string;
  name: string;
  year?: string;
  [key: string]: any;
}

export interface Site {
  id: string;
  name: string;
  [key: string]: any;
}

export interface AuthContextType {
  authData: AuthData;
  setAuthData: (data: AuthData) => void;
  lstPLTs: PLT[];
  setlstPLTs: (plts: PLT[]) => void;
  lstCompanys: Company[];
  setLstCompanys: (companies: Company[]) => void;
  lstSites: Site[];
  setLstSites: (sites: Site[]) => void;
  token: string | null;
  setToken: (token: string | null) => void;
  selectedPLT: PLT | null;
  setSelectedPLT: (plt: PLT | null) => void;
  selectedYear: Company | null;
  setSelectedYear: (company: Company | null) => void;
  selectedSite: Site | null;
  setSelectedSite: (site: Site | null) => void;
  isAuthenticated: boolean;
  setIsAuthenticated: (auth: boolean) => void;
}

// Create the context with proper typing
const AuthContext = createContext<AuthContextType | null>(null);

interface AuthContextProviderProps {
  children: ReactNode;
}

export const AuthContextProvider = ({ children }: AuthContextProviderProps) => {
  const [authData, setAuthData] = useState<AuthData>({
    loginResponse: {},
    pcsData: {},
  });

  const [isAuthenticated, setIsAuthenticated] = useState<boolean>(false);
  const [token, setToken] = useState<string | null>(null);
  const [lstPLTs, setlstPLTs] = useState<PLT[]>([]);
  const [lstCompanys, setLstCompanys] = useState<Company[]>([]);
  const [lstSites, setLstSites] = useState<Site[]>([]);
  const [selectedPLT, setSelectedPLT] = useState<PLT | null>(null);
  const [selectedYear, setSelectedYear] = useState<Company | null>(null);
  const [selectedSite, setSelectedSite] = useState<Site | null>(null);
  // console.log(
  //   "Authdata:", authData,
  //   "selectedPLT:", selectedPLT,
  //   "| selectedYear:", selectedYear,
  //   "| selectedSite:", selectedSite
  // );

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

export const useAuthContext = (): AuthContextType => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuthContext must be used within AuthContextProvider');
  }
  return context;
};

export default AuthContext;