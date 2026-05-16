// utils/findMenuItem.ts
interface MenuItem {
  moduleName: string;
  refModuleName: string;
  menuText: string;
  mnuName: string;
  toolTip: string | null;
  permission: string;
  saveDate: string | null;
  viewDate: string | null;
  deleteDate: string | null;
  allowValueUpto: string | null;
  controlPermission: any[];
  userMenuList: MenuItem[];
}

const findMenuItem = (userMenu: MenuItem[] | null | undefined, targetName: string): MenuItem | null => {
  if (!userMenu || !Array.isArray(userMenu)) return null;

  for (const item of userMenu) {
    if (`/${item.mnuName}` === targetName) {
      return item;
    }

    if (item.userMenuList?.length) {
      const foundInSubmenu = findMenuItem(item.userMenuList, targetName);
      if (foundInSubmenu) return foundInSubmenu;
    }
  }

  return null;
};

export default findMenuItem;