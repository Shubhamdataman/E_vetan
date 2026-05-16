import { createContext, useContext, useState } from 'react';
import DashboardIcon from '@mui/icons-material/Dashboard';
export const DmContext = createContext();

export const useDmContext = () => useContext(DmContext);

export const DmContextProvider = ({ children }) => {
  const [module, setModule] = useState({
    menuText: 'Dashboard',
    description: 'Overview & insights',
    icon: <DashboardIcon />,
    permision: true,
  });

  const [mnu, setMnu] = useState([]);

  const [userMenu, setUserMenu] = useState([]);
  const [permissions, setPermissions] = useState({});
  const [selectedPage, setSelectedPage] = useState({});
   const hasPermission = (menuName, action) => {
    const menuPerm = permissions[menuName];
    if (!menuPerm) return false;
    
    const actions = {
      'A': 'add',
      'E': 'edit',
      'D': 'delete',
      'P': 'view'
    };
    
    const actionChar = Object.keys(actions).find(key => actions[key] === action);
    return menuPerm.includes(actionChar);
  };
  return (
    <DmContext.Provider
      value={{
        module,
        setModule,
        mnu,
        setMnu,
        userMenu,
        setUserMenu,
        selectedPage,
        setSelectedPage,
        permissions,
        setPermissions,
        hasPermission
      }}
    >
      {children}
    </DmContext.Provider>
  );
};
