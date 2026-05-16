import React, { useEffect, useMemo, useState } from 'react';
import {
  List,
  ListItemButton,
  ListItemText,
  ListItemIcon,
  Collapse,
  Box,
  Tooltip,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import CircleIcon from '@mui/icons-material/FiberManualRecord';
import RadioButtonCheckedIcon from '@mui/icons-material/RadioButtonChecked';
import { useNavigate, useLocation } from 'react-router-dom';
import { useThemeMode, useDmContext } from '@dataman-erp/shared';

// 📌 Updated Menu Data with Icons
const menuData = [
  {
    name: 'Master',
    icon: <RadioButtonCheckedIcon />,
    submenu: [
      { name: 'Employee Master', route: '/employeeMaster' },
      { name: 'Bank Account Detail', route: '/bankAccountDetail' },
      { name: 'EmployeeTypeMaster', route: '/employeeTypeMaster' },
      { name: 'DesignationMaster', route: '/designationMaster' },
      { name: 'DepartmentMaster', route: '/departmentMaster' },
      { name: 'City Master', route: '/cityMaster' },
      { name: 'State Master', route: '/stateMaster' },
      { name: 'Country Master', route: '/countryMaster' },
      { name: 'Currency Master', route: '/currencyMaster' },
      { name: 'Attendance Status Master', route: '/attendanceStatusMaster' },
      { name: 'Holiday Master', route: '/holidayMaster' },
      { name: 'Shift Master', route: '/shiftMaster' },
    ],
  },
  {
    name: 'Transaction',
    icon: <RadioButtonCheckedIcon />,
    submenu: [
      { name: 'Tour Entry', route: '/tourEntry' },
      { name: 'Leave Entry', route: '/leaveEntry' },
      { name: 'Daily Attendance Entry', route: '/dailyAttendanceEntry' },
      { name: 'Monthly Attendance Entry', route: '/monthlyAttendanceEntry' },
      { name: 'Loan Advance', route: '/loanAdvance' },
    ],
  },
];

const DashboardMenu = ({ isExpanded, onItemClick, searchText = '' }) => {
  const { mode } = useThemeMode();
  const [openMenu, setOpenMenu] = useState(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { userMenu } = useDmContext();

  useEffect(() => {
    // console.log('userMenu at evetan dashboard', userMenu);
    userMenu.forEach((menu) => {
      if (menu.userMenuList.some((s) => s.mnuName === location.pathname)) {
        setOpenMenu(menu.mnuName);
      }
    });
  }, [location.pathname]);
  const filteredMenu = useMemo(() => {
    return userMenu
      ?.map((menu) => {
        const filteredSubMenu = menu.userMenuList.filter((sub) =>
          sub.menuText?.toLowerCase().includes(searchText.toLowerCase())
        );

        if (menu.menuText?.toLowerCase().includes(searchText.toLowerCase())) {
          return menu;
        }

        if (filteredSubMenu.length > 0) {
          return {
            ...menu,
            userMenuList: filteredSubMenu,
          };
        }

        return null;
      })
      .filter(Boolean);
  }, [userMenu, searchText]);
  useEffect(() => {
    if (searchText && filteredMenu.length > 0) {
      setOpenMenu(filteredMenu[0].mnuName);
    }
  }, [searchText, filteredMenu]);
  useEffect(() => {
    if (!searchText) {
      setOpenMenu(null);
    }
  }, [searchText]);

  return (
    <List sx={{ px: 1 }}>
      {filteredMenu.map((menu) => {
        const isOpen = openMenu === menu.mnuName;

        return (
          <Box key={menu.mnuName}>
            <Tooltip title={!isExpanded ? menu.mnuName : ''} placement="right">
              <ListItemButton
                onClick={() => setOpenMenu(isOpen ? null : menu.mnuName)}
                sx={{
                  borderRadius: 2,
                  mb: 0.5,
                  px: 2,
                  '&:hover': {
                    bgcolor:
                      mode === 'dark'
                        ? 'rgba(148,163,184,0.12)'
                        : 'action.hover',
                  },
                }}
              >
                <ListItemIcon sx={{ minWidth: 36 }}>
                  {<RadioButtonCheckedIcon />}
                </ListItemIcon>

                {isExpanded && (
                  <>
                    <ListItemText
                      primary={menu.menuText}
                      primaryTypographyProps={{
                        fontWeight: 600,
                        fontSize: 16,
                      }}
                    />
                    {menu.userMenuList.length > 0 &&
                      (isOpen ? <ExpandLessIcon /> : <ExpandMoreIcon />)}
                  </>
                )}
              </ListItemButton>
            </Tooltip>

            <Collapse in={isOpen} timeout="auto" unmountOnExit>
              <List disablePadding>
                {menu.userMenuList.map((sub) => {
                  // console.log(
                  //   'location.pathname',
                  //   location.pathname,
                  //   '~~~sub.mnuName',
                  //   sub.mnuName
                  // );
                  const isActive = location.pathname === `/${sub.mnuName}`;

                  return (
                    <Tooltip
                      key={sub.mnuName}
                      title={!isExpanded ? sub.mnuName : ''}
                      placement="right"
                    >
                      <ListItemButton
                        onClick={() => {
                          navigate(sub.mnuName);
                          onItemClick?.();
                        }}
                        sx={{
                          borderRadius: 2,
                          mb: 0.2,
                          bgcolor: isActive
                            ? mode === 'dark'
                              ? 'rgba(59,130,246,0.22)'
                              : 'rgba(25,118,210,0.12)'
                            : 'transparent',
                          borderLeft: isActive
                            ? `3px solid ${
                                mode === 'dark' ? '#3B82F6' : '#1976d2'
                              }`
                            : '3px solid transparent',
                          '&:hover': {
                            bgcolor:
                              mode === 'dark'
                                ? 'rgba(59,130,246,0.28)'
                                : 'rgba(25,118,210,0.08)',
                          },
                        }}
                      >
                        <ListItemIcon sx={{ minWidth: 28 }}>
                          <CircleIcon
                            sx={{
                              fontSize: 12,
                              color: isActive
                                ? mode === 'dark'
                                  ? '#60A5FA'
                                  : 'primary.main'
                                : mode === 'dark'
                                ? '#64748B'
                                : 'text.disabled',
                            }}
                          />
                        </ListItemIcon>

                        {isExpanded && (
                          <ListItemText
                            primary={sub.menuText}
                            primaryTypographyProps={{
                              fontSize: 13,
                              fontWeight: isActive ? 600 : 400,
                            }}
                          />
                        )}
                      </ListItemButton>
                    </Tooltip>
                  );
                })}
              </List>
            </Collapse>
          </Box>
        );
      })}
    </List>
  );
};

export default DashboardMenu;
