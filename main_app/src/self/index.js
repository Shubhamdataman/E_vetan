const menuStructure = { modules: [] };

export const addModule = (moduleName, moduleTxt) => {
  if (!menuStructure.modules.some((mod) => mod.moduleName === moduleName)) {
    menuStructure.modules.push({
      moduleName,
      moduleTxt,
      userMenu: [],
    });
  }
};

export const addMenuItem = (moduleName, menuTxt, menuName, ) => {
  const module = menuStructure.modules.find((mod) => mod.moduleName === moduleName);
  if (module) {
    module.userMenu.push({menuTxt: menuTxt, menuName: menuName, subMenu: [] });
  }
};

export const addSubMenu = (moduleName, menuName, subMenuTxt, subMenuTitle) => {
  const module = menuStructure.modules.find((mod) => mod.moduleName === moduleName);
  if (module) {
    const parentMenu = module.userMenu.find((menu) => menu.menuTxt === menuName);
    if (parentMenu) {
      parentMenu.subMenu.push({ subMenuTxt: subMenuTxt, subMenuName: subMenuTitle });
    }
  }
};

// Fetch menu from backend
export const fetchMenuFromBackend = async () => {
  const response = await fetch("https://your-backend.com/api/menu");
  return response.json();
};

// Send menu data to backend
export const sendMenuToBackend = async () => {
  const response = await fetch("https://your-backend.com/api/menu", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(menuStructure),
  });
  return response.json();
};

export const getMenuStructure = () => menuStructure;
