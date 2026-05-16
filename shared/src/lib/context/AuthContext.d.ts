import React from 'react';

export interface LoginResponse {
  accessToken?: string;
  refreshToken?: string;
  userId?: string;
  userName?: string;
}

export interface PcsData {
  companyId?: string;
  companyName?: string;
}

export interface AuthData {
  loginResponse: LoginResponse;
  pcsData: PcsData;
}

export interface PLT {
  id: string;
  name: string;
}

export interface Company {
  id: string;
  name: string;
  year?: string;
}

export interface Site {
  id: string;
  name: string;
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

export declare const AuthContext: React.Context<AuthContextType | null>;
export declare const useAuthContext: () => AuthContextType;
export declare const AuthContextProvider: React.FC<{ children: React.ReactNode }>;