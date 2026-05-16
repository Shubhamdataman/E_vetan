import React, { useState } from 'react';

const DynamicMenu = ({ data }) => {
  const [menuPath, setMenuPath] = useState([]);

  // Flatten all top-level keys (master, transactions, etc.)
  const topLevelItems = data.flatMap(obj => Object.values(obj)[0] || []);

  // Get current menu items based on navigation path
  const getCurrentItems = () => {
    let currentItems = topLevelItems;

    for (const { menuKey, index } of menuPath) {
      if (currentItems[index]?.userMenuList) {
        currentItems = currentItems[index].userMenuList;
      } else {
        return []; // Invalid path? Reset.
      }
    }

    return currentItems;
  };

  // Handle menu item selection
  const handleSelect = (item, index) => {
    if (item.userMenuList?.length > 0) {
      setMenuPath([...menuPath, { menuKey: item.mnuName || item.menuText, index }]);
    } else {
      // console.log("Leaf node selected:", item); // Handle final action
    }
  };

  // Handle going back to a previous menu
  const handleBack = (level) => {
    setMenuPath(menuPath.slice(0, level));
  };

  return (
    <div className="dynamic-menu">
      {/* Breadcrumbs */}
      {menuPath.length > 0 && (
        <div className="breadcrumbs">
          <button onClick={() => handleBack(0)}>Home</button>
          {menuPath.map(({ menuKey }, level) => (
            <span key={level}>
              <span> &gt; </span>
              <button onClick={() => handleBack(level + 1)}>{menuKey}</button>
            </span>
          ))}
        </div>
      )}

      {/* Current menu level */}
      <div className="current-menu">
        <h3>
          {menuPath.length === 0
            ? "Main Menu"
            : menuPath[menuPath.length - 1].menuKey}
        </h3>
        <ul>
          {getCurrentItems().map((item, index) => (
            <li key={index}>
              <button onClick={() => handleSelect(item, index)}>
                {item.mnuName || item.menuText}
                {item.userMenuList?.length > 0 && " →"}
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
};

export default DynamicMenu;