import { createContext, useContext, useState } from 'react';
import DashboardIcon from '@mui/icons-material/Dashboard';
const DmContext = createContext();

export const useDmContext = () => useContext(DmContext);

export const DmContextProvider = ({ children }) => {
  const [module, setModule] = useState({
    name: 'Dashboard',
    description: 'Overview & insights',
    icon: <DashboardIcon />,
    permision: true,
  });

  // const [mnu, setMnu] = useState([
  //   {
  //     userName: 'SA',
  //     mnuModule: 'Utility',
  //     mnuName: 'Dashboard',
  //     parent: 'CurrencyMaster',
  //     permission: 'AEDP',
  //     isActive: 1
  //   },
  // ]);
  const [mnu, setMnu] = useState([
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Currency Master',
      parent: 'Masters',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Country Master',
      parent: 'Masters',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'State Master',
      parent: 'Masters',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'City Master',
      parent: 'Masters',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Zone Master',
      parent: 'Masters',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Nationality Master',
      parent: 'Masters',
      permission: 'AEDP',
      isActive: 1,
    },

    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Product Licensed To',
      parent: 'Manage Company',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Company Master',
      parent: 'Manage Company',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Branch Master',
      parent: 'Manage Company',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Site Master',
      parent: 'Manage Company',
      permission: 'AEDP',
      isActive: 1,
    },

    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'User Master',
      parent: 'Manage User',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'User Permission',
      parent: 'Manage User',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Copy User Permission',
      parent: 'Manage User',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Change Password',
      parent: 'Manage User',
      permission: 'AEDP',
      isActive: 1,
    },

    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'User Permission Register',
      parent: 'General Reports',
      permission: 'AEDP',
      isActive: 1,
    },

    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Overhead Master',
      parent: 'Configurations',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Overhead Configuration',
      parent: 'Configurations',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Overhead Line Configuration',
      parent: 'Configurations',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'GST Structure',
      parent: 'Configurations',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'GUI Template Master',
      parent: 'Configurations',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'GUI Configuration',
      parent: 'Configurations',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Walk Through Master',
      parent: 'Configurations',
      permission: 'AEDP',
      isActive: 1,
    },

    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Manage Voucher Type',
      parent: 'Tools',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'DocId Master',
      parent: 'Tools',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Number System',
      parent: 'Tools',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'File Type Master',
      parent: 'Tools',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Modify Reason Master',
      parent: 'Tools',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Menu Codification Master',
      parent: 'Tools',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'OSR Export',
      parent: 'Tools',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'OSR Import',
      parent: 'Tools',
      permission: 'AEDP',
      isActive: 1,
    },
    {
      userName: 'SA',
      mnuModule: 'Utility',
      mnuName: 'Data Backup',
      parent: 'Tools',
      permission: 'AEDP',
      isActive: 1,
    },
  ]);

  const [userMenu, setUserMenu] = useState([])
  return (
    <DmContext.Provider value={{ module, setModule, mnu, setMnu, userMenu, setUserMenu }}>
      {children}
    </DmContext.Provider>
  );
};
