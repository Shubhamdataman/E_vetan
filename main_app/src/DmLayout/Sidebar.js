import { lazy, Suspense, useEffect, useState } from 'react';
import {
  Drawer,
  List,
  Box,
  CircularProgress,
  IconButton,
  TextField,
  InputAdornment,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import { useDmContext, useThemeMode } from '@dataman-erp/shared';
import { Search } from '@mui/icons-material';

const loadRemoteModule = async (scope, module) => {
  await __webpack_init_sharing__('default');
  const container = window[scope];
  await container.init(__webpack_share_scopes__.default);
  const factory = await container.get(module);
  return factory();
};

const loadModuleMenu = () =>
  lazy(() => loadRemoteModule('evetan', './DashboardMenu'));

const drawerWidth = 240;
const collapsedWidth = 64;

const Sidebar = ({ open, setOpen, handleClose, isMobile }) => {
  const [searchText, setSearchText] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const { mode } = useThemeMode();
  const { module, userMenu } = useDmContext();
  const [hoverOpen, setHoverOpen] = useState(false);

  const drawerIsExpanded = isMobile ? open : open || hoverOpen;
  const ModuleMenu = loadModuleMenu();


  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchText);
    }, 400); // 300ms delay

    return () => clearTimeout(timer);
  }, [searchText]);

  return (
    <Drawer
      variant={isMobile ? 'temporary' : 'permanent'}
      open={isMobile ? open : drawerIsExpanded}
      onClose={isMobile ? handleClose : undefined}
      onMouseEnter={() => !isMobile && setHoverOpen(true)}
      onMouseLeave={() => !isMobile && setHoverOpen(false)}
      ModalProps={{ keepMounted: true }}
      sx={{
        '& .MuiDrawer-paper': {
          width: drawerIsExpanded ? drawerWidth : collapsedWidth,
          boxShadow: isMobile ? 6 : 2,
          borderRadius: isMobile ? '16px 16px 0 0' : '16px',
          bgcolor: mode === 'dark' ? '#0F172A' : '#F8FAFC',
          color: mode === 'dark' ? '#E5E7EB' : '#111827',
          borderRight: 'none',
          overflow: 'hidden', // 🔥 important
          height: isMobile ? 'calc(100vh - 65px)' : 'calc(100vh - 80px)',
          mt: isMobile ? 7 : 8,
          ml: 2,
          transition: 'width 0.3s',
        },
      }}
    >
      {/* 🔥 Flex Column Wrapper */}
      <Box
        sx={{
          display: 'flex',
          flexDirection: 'column',
          height: '100%',
        }}
      >
        {/* Mobile Header */}
        {isMobile && (
          <Box
            sx={{
              px: 2,
              py: 1,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              borderBottom: `2px solid ${
                mode === 'dark' ? '#1E293B' : '#E5E7EB'
              }`,
            }}
          >
            <Box sx={{ fontWeight: 600 }}>Menu</Box>
            <IconButton size="small" onClick={handleClose}>
              <CloseIcon />
            </IconButton>
          </Box>
        )}

        {/* 🔍 Search (Fixed) */}
        <Box
          sx={{
            px: 1,
            py: 1,
            borderBottom: `2px solid ${
              mode === 'dark' ? '#1E293B' : '#E5E7EB'
            }`,
          }}
        >
          <TextField
            size="small"
            fullWidth
            placeholder="Search menu..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <Search fontSize="small" />
                </InputAdornment>
              ),
            }}
            sx={{
              '& .MuiOutlinedInput-root': {
                borderRadius: 2,
              },
            }}
          />
        </Box>

        {/* 📜 Scrollable Menu Area */}
        <Box
          sx={{
            flex: 1,
            overflowY: 'auto',
            // px: 1,
            '&::-webkit-scrollbar': { width: '6px' },
            '&::-webkit-scrollbar-thumb': {
              backgroundColor: mode === 'dark' ? '#475569' : '#aaa',
              borderRadius: '10px',
            },
          }}
        >
          <List dense>
            <Suspense
              fallback={
                <CircularProgress size={24} sx={{ mx: 'auto', my: 2 }} />
              }
            >
              <ModuleMenu
                isExpanded={drawerIsExpanded}
                searchText={debouncedSearch}
                onItemClick={() => setOpen(false)}
              />
            </Suspense>
          </List>
        </Box>
      </Box>
    </Drawer>
  );
};

export default Sidebar;
