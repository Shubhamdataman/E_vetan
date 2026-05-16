import React, { useEffect, useState } from 'react';
import {
  AppBar,
  Toolbar,
  Typography,
  Box,
  IconButton,
  Grid,
  Button,
  Menu,
  MenuItem,
  useMediaQuery,
  useTheme,
  CssBaseline,
  Chip,
  DialogTitle,
  DialogContent,
  DialogContentText,
  DialogActions,
  Dialog,
  Divider,
} from '@mui/material';
import MenuIcon from '@mui/icons-material/Menu';
import SearchIcon from '@mui/icons-material/Search';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import { Outlet, useNavigate } from 'react-router-dom';
import Sidebar from './Sidebar';
import { apps } from './menuData';
import { addMenuItem, addModule, addSubMenu, getMenuStructure } from '../self';
import { useThemeMode, useDmContext } from '@dataman-erp/shared';
import LightModeIcon from '@mui/icons-material/LightMode';
import DarkModeIcon from '@mui/icons-material/DarkMode';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import LogoutIcon from '@mui/icons-material/Logout';
import { useAuthContext } from '@dataman-erp/shared-ts';
import { WarningAmberRounded } from '@mui/icons-material';
// import { userMenu } from '../../../webjobs/src/components/DashboardMenu/index';

const drawerWidth = 240;
const collapsedWidth = 64;

const DmLayout = () => {
  const {
    // setAuthData,
    // setlstPLTs,
    // setLstCompanys,
    // setLstSites,
    // setToken,
    authData,
    selectedSite,
    selectedYear,
    selectedPLT,
    setIsAuthenticated,
  } = useAuthContext();
  const theme = useTheme();
  const isMobile = useMediaQuery('(max-width:600px)');
  const [open, setOpen] = useState(!isMobile);
  const [anchorEl, setAnchorEl] = useState(null);
  const [anchorE2, setAnchorE2] = useState(null);
  const [openConfirm, setOpenConfirm] = useState(false);

  const { setModule, userMenu } = useDmContext();
  const { mode, toggleTheme } = useThemeMode();

  const navigate = useNavigate();

  // Flatten all top-level keys (master, transactions, etc.)
  // const modules = userMenu.flatMap((obj) => Object.values(obj)[0] || []);

  // useEffect(()=>{
  //   console.log("userMenu", modules)
  //     },[modules]);
  useEffect(() => {
    setOpen(!isMobile);
  }, [isMobile]);

  const handleSidebarToggle = () => setOpen(!open);
  const handleCloseSidebar = () => isMobile && setOpen(false);
  const handleClose = () => setAnchorEl(null);

  const getIcon = (selectedItem) => {
    const app = apps.find((item) => selectedItem?.menuText === item?.name);
    return app?.icon;
  };

  const handleMenu = (event) => {
    setAnchorE2(event.currentTarget);
  };

  return (
    <>
      <CssBaseline />

      <AppBar
        position="fixed"
        sx={{
          bgcolor: mode === 'light' ? '#64748B' : '#0F172A',
          backgroundImage: 'none',
          zIndex: (theme) => theme.zIndex.drawer + 1,
          boxShadow: 0,
          borderBottomLeftRadius: '16px',
          borderBottomRightRadius: '16px',
        }}
      >
        <Toolbar
          variant="dense"
          sx={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <Box
            sx={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
            }}
          >
            <IconButton
              onClick={handleSidebarToggle}
              sx={{ mr: 2, color: 'text.ternary' }}
            >
              <MenuIcon fontSize="small" />
            </IconButton>
            <Typography
              sx={{
                color: 'text.ternary',
                fontSize: { xs: 14, sm: 16 },
                fontWeight: 600,
                whiteSpace: 'nowrap',
              }}
            >
              e-Vetan
            </Typography>
            {/* <Box
              sx={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}
              onClick={(e) => setAnchorEl(e.currentTarget)}
            >
              <Typography sx={{ color: 'text.ternary', fontSize: 16 }}>
                Module
              </Typography>
              <IconButton
                onClick={handleSidebarToggle}
                sx={{ color: 'text.ternary' }}
              >
                <ExpandMoreIcon fontSize="small" />
              </IconButton>
            </Box> */}
          </Box>
          <Box>
            {/* <IconButton sx={{ mr: 0, color: 'text.ternary' }}>
              <SearchIcon fontSize="small" />
            </IconButton> */}
            <IconButton onClick={toggleTheme} sx={{ color: 'text.ternary' }}>
              {mode === 'light' ? <DarkModeIcon /> : <LightModeIcon />}
            </IconButton>

            <IconButton
              sx={{ ml: 1, color: 'text.ternary' }}
              onClick={handleMenu}
            >
              <AccountCircleIcon fontSize="small" />
            </IconButton>
          </Box>
        </Toolbar>
      </AppBar>

      <Grid
        container
        sx={{
          position: 'relative',
          mt: isMobile ? 7 : 8,
          height: isMobile ? 'calc(100vh - 65px)' : 'calc(100vh - 80px)',
        }}
      >
        {!isMobile && (
          <Grid
            item
            sx={{
              width: open ? drawerWidth : collapsedWidth,
              transition: 'width 0.3s',
              overflowY: 'auto',
            }}
          >
            <Sidebar
              open={open}
              setOpen={setOpen}
              handleClose={handleCloseSidebar}
              isMobile={false}
            />
          </Grid>
        )}

        <Grid
          item
          xs
          zeroMinWidth
          sx={{
            pr: isMobile ? 2 : 2,
            pl: isMobile ? 2 : 4,
            display: 'flex',
            flexDirection: 'column',
            flexGrow: 1,
            minHeight: '100dvh',
          }}
        >
          <Outlet />
        </Grid>

        {/* Sidebar overlay for mobile */}
        {isMobile && open && (
          <Sidebar
            open={open}
            setOpen={setOpen}
            handleClose={handleCloseSidebar}
            isMobile={true}
          />
        )}
      </Grid>

      {/* Module Menu Dropdown */}
      <Menu
        anchorEl={anchorEl}
        open={Boolean(anchorEl)}
        onClose={handleClose}
        onMouseLeave={handleClose}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        transformOrigin={{ vertical: 'top', horizontal: 'left' }}
        sx={{
          mt: 1,
          maxHeight: isMobile ? 350 : 'initial',
          overflowY: isMobile ? 'scroll' : 'visible',
        }}
      >
        <Box sx={{ width: isMobile ? 200 : 400 }}>
          <Grid container spacing={1}>
            {/* {apps.map((app, index) => ( */}
            {/* {modules.map((app, index) => (
              <Grid item xs={6} sm={4} key={index}>
                <MenuItem
                  onClick={() => {
                    // console.log("appp", app)
                    setModule(app);
                    handleClose();
                  }}
                  sx={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                  }}
                >
                  <Box
                    sx={{
                      color: 'text.fourth',
                      borderRadius: 1,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: isMobile ? 22 : 28,
                      height: isMobile ? 22 : 28,
                    }}
                  >
                    {getIcon(app)}
                  </Box>
                  <Typography
                    sx={{ fontSize: isMobile ? '10px' : '14px', mt: 1 }}
                  >
                    {app.menuText}
                  </Typography>
                </MenuItem>
              </Grid>
            ))} */}
          </Grid>
        </Box>
      </Menu>

      {/* User Menu Dropdown - Compact & Attractive */}
      <Menu
        anchorEl={anchorE2}
        open={Boolean(anchorE2)}
        onClose={() => setAnchorE2(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'right' }}
        transformOrigin={{ vertical: 'top', horizontal: 'right' }}
        sx={{
          '& .MuiPaper-root': {
            mt: 0.5,
            minWidth: 200,
            borderRadius: '12px',
            boxShadow:
              mode === 'light'
                ? '0 8px 24px rgba(0, 0, 0, 0.12)'
                : '0 8px 24px rgba(0, 0, 0, 0.4)',
            overflow: 'hidden',
            backdropFilter: 'blur(8px)',
          },
        }}
      >
        <Box>
          {/* Profile Summary */}
          <Box
            sx={{
              px: 2,
              py: 1.5,
              mb: 1,
              borderBottom: `1px solid ${
                mode === 'light' ? 'rgba(0,0,0,0.08)' : 'rgba(255,255,255,0.1)'
              }`,
            }}
          >
            <Typography
              sx={{
                fontSize: '13px',
                fontWeight: 600,
                color: mode === 'light' ? '#1E293B' : '#E2E8F0',
              }}
            >
              {selectedPLT?.Comp_Name}
            </Typography>

            <Typography
              sx={{
                fontSize: '11px',
                color: mode === 'light' ? '#64748B' : '#94A3B8',
                mt: 0.3,
              }}
            >
              Site:{selectedSite?.name}
            </Typography>

            {/* FY Row */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mt: 0.5,
              }}
            >
              <Typography
                sx={{
                  fontSize: '11px',
                  color: mode === 'light' ? '#64748B' : '#94A3B8',
                }}
              >
                FY: {selectedYear?.cyear}
              </Typography>

              <Chip
                label="Change"
                size="small"
                onClick={() => setOpenConfirm(true)}
                sx={{
                  height: 22,
                  fontSize: '13px',
                  fontWeight: 600,
                  cursor: 'pointer',
                  borderRadius: '6px',

                  ...(mode === 'light'
                    ? {
                        bgcolor: '#EEF2FF',
                        color: '#4338CA',
                        '&:hover': {
                          bgcolor: '#E0E7FF',
                        },
                      }
                    : {
                        bgcolor: 'rgba(99,102,241,0.15)',
                        color: '#A5B4FC',
                        '&:hover': {
                          bgcolor: 'rgba(99,102,241,0.25)',
                        },
                      }),
                }}
              />
            </Box>
          </Box>

          {/* Profile MenuItem */}
          <MenuItem
            onClick={() => setAnchorE2(null)}
            sx={{
              py: 1.5,
              px: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor:
                  mode === 'light'
                    ? 'rgba(100, 116, 139, 0.08)'
                    : 'rgba(148, 163, 184, 0.1)',
                pl: 2.5,
              },
            }}
          >
            <PersonIcon
              sx={{
                fontSize: 20,
                color: mode === 'light' ? '#64748B' : '#94A3B8',
              }}
            />
            <Typography sx={{ fontSize: '14px', fontWeight: 500 }}>
              {authData?.pcsData?.userName
                ? `${authData?.pcsData?.userName} (${
                    authData?.pcsData?.userDescription ?? ''
                  })`
                : 'Profile'}
            </Typography>
          </MenuItem>

          {/* Change Password MenuItem */}
          <MenuItem
            onClick={() => {
              setAnchorE2(null);
              navigate('/change-password');
            }}
            sx={{
              py: 1.5,
              px: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              transition: 'all 0.2s ease',
              '&:hover': {
                bgcolor:
                  mode === 'light'
                    ? 'rgba(100, 116, 139, 0.08)'
                    : 'rgba(148, 163, 184, 0.1)',
                pl: 2.5,
              },
            }}
          >
            <LockIcon
              sx={{
                fontSize: 20,
                color: mode === 'light' ? '#64748B' : '#94A3B8',
              }}
            />
            <Typography sx={{ fontSize: '14px', fontWeight: 500 }}>
              Change Password
            </Typography>
          </MenuItem>

          {/* Divider */}
          <Box
            sx={{
              my: 0.5,
              mx: 0,
              borderTop: `1px solid ${
                mode === 'light'
                  ? 'rgba(0, 0, 0, 0.08)'
                  : 'rgba(255, 255, 255, 0.1)'
              }`,
            }}
          />

          {/* Logout MenuItem */}
          <MenuItem
            onClick={() => {
              setAnchorE2(null);
              setIsAuthenticated(false);
            }}
            sx={{
              py: 1.5,
              px: 2,
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              transition: 'all 0.2s ease',
              color: '#ef4444',
              '&:hover': {
                bgcolor: 'rgba(239, 68, 68, 0.08)',
                pl: 2.5,
              },
            }}
          >
            <LogoutIcon sx={{ fontSize: 20 }} />
            <Typography sx={{ fontSize: '14px', fontWeight: 500 }}>
              Logout
            </Typography>
          </MenuItem>
        </Box>
      </Menu>

      <Dialog
        open={openConfirm}
        maxWidth="xs"
        fullWidth
        onClose={() => setOpenConfirm(false)}
        PaperProps={{
          sx: {
            borderRadius: 2,
            boxShadow: 24,
          },
        }}
        sx={{
          backdropFilter: 'blur(4px)',
          backgroundColor: 'rgba(0,0,0,0.15)',
        }}
      >
        <DialogTitle sx={{ pb: 1 }}>
          <Box display="flex" alignItems="center" gap={1.5}>
            <WarningAmberRounded color="warning" fontSize="large" />
            <Typography variant="h6" fontWeight={600}>
              Are you sure? You want to change site / branch.
            </Typography>
          </Box>
        </DialogTitle>

        <Divider />

        <DialogActions sx={{ px: 3, pb: 2 }}>
          <Button
            variant="contained"
            color="info"
            onClick={() => {
              setOpenConfirm(false);
              setAnchorE2(null);
              navigate('/site-name');
            }}
            sx={{ minWidth: 90 }}
          >
            Yes
          </Button>
          <Button
            variant="outlined"
            color="error"
            onClick={() => setOpenConfirm(false)}
            sx={{ minWidth: 90 }}
          >
            No
          </Button>
        </DialogActions>
      </Dialog>
    </>
  );
};

export default DmLayout;
