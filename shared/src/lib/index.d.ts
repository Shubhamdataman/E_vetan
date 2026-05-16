// shared/index.d.ts
export { 
  useAuthContext, 
  AuthContextProvider 
} from './auth-context';

// Re-export the types if needed
export type { 
  AuthContextType, 
  AuthData, 
  LoginResponse, 
  PcsData, 
  PLT, 
  Company, 
  Site 
} from './auth-context';

export {
  useDmContext,
  DmContextProvider
} from './dm-context';