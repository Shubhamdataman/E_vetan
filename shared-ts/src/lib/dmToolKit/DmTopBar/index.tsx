import {
  AppBar,
  Box,
  Button,
  IconButton,
  Menu,
  MenuItem,
  Toolbar,
  Tooltip,
  Typography,
} from '@mui/material';
import {
  Search as SearchIcon,
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Print as PrintIcon,
  Save as SaveIcon,
  Cancel as CancelIcon,
  MoreVert as MoreVertIcon,
  Folder as FolderIcon,
} from '@mui/icons-material';
import MenuIcon from '@mui/icons-material/Menu';
import CorporateFareIcon from '@mui/icons-material/CorporateFare';
import { useState, MouseEvent } from 'react';

/* =======================
   Helper Functions
======================= */
const checkPermission = (
  permissions: string | undefined,
  action: string
): boolean => {
  if (!permissions) return true; // Default to true if no permissions provided

  const permissionMap: Record<string, string | string[]> = {
    add: 'A',
    edit: 'E',
    delete: 'D',
    view: 'P',
    save: ['A', 'E'], // Save requires Add or Edit permission
  };

  const required = permissionMap[action];
  if (Array.isArray(required)) {
    return required.some((perm) => permissions.includes(perm));
  }
  return permissions.includes(required);
};

/* =======================
   Types
======================= */
interface DmTopBarProps {
  title: string;
  mode: string;
  onAction: (action: string) => void;
  onSearchClick: () => void;
  hasData: boolean;
  MODES: Record<string, string>;
  theme: any;
  permissions?: string;
  controlPermission?: Array<string>;
  saveButtonLabel?: string;
  customButton?: JSX.Element;
}

interface ManageOption {
  label: string;
  action: string;
  icon: JSX.Element;
}

/* =======================
   Component
======================= */
function DmTopBar({
  title,
  mode,
  onAction,
  onSearchClick,
  hasData,
  MODES,
  theme,
  permissions = 'AEDP',
  controlPermission,
  saveButtonLabel = 'Save',
  customButton,
}: DmTopBarProps) {
  const isBrowseMode = mode === MODES.BROWSE;
  const [anchorEl, setAnchorEl] = useState<HTMLElement | null>(null);
  const [manageAnchorEl, setManageAnchorEl] = useState<HTMLElement | null>(
    null
  );

  const isActionsMenuOpen = Boolean(anchorEl);
  const isManageMenuOpen = Boolean(manageAnchorEl);

  // Check permissions for each action
  const canAdd = checkPermission(permissions, 'add');
  const canEdit = checkPermission(permissions, 'edit');
  const canDelete = checkPermission(permissions, 'delete');
  const canSave = checkPermission(permissions, 'save');
  const canView = checkPermission(permissions, 'view'); // For manage menu visibility

  const handleActionsMenuOpen = (event: MouseEvent<HTMLElement>) => {
    setAnchorEl(event.currentTarget);
  };

  const handleActionsMenuClose = () => {
    setAnchorEl(null);
  };

  const handleManageMenuOpen = (event: MouseEvent<HTMLElement>) => {
    setManageAnchorEl(event.currentTarget);
  };

  const handleManageMenuClose = () => {
    setManageAnchorEl(null);
  };

  const handleMenuAction = (action: string) => {
    onAction(action);
    handleActionsMenuClose();
    handleManageMenuClose();
  };

  const showManageMenu = isBrowseMode && hasData && canView;

  const manageOptions: ManageOption[] = [
    {
      label: 'Manage File',
      action: 'ManageFile',
      icon: <FolderIcon fontSize="small" />,
    },
    {
      label: 'Manage Site',
      action: 'ManageSite',
      icon: <CorporateFareIcon fontSize="small" />,
    },
  ];

  return (
    <AppBar
      position="static"
      color="primary"
      sx={{ zIndex: theme.zIndex.drawer + 1 }}
    >
      <Toolbar
        variant="dense"
        sx={{ minHeight: '48px', justifyContent: 'flex-start' }}
      >
        <Typography
          variant="h6"
          component="div"
          sx={{
            fontWeight: 600,
            display: 'block',
            fontSize: { xs: '12px', sm: '16px' },
            mr: 1,
          }}
        >
          {title}
        </Typography>

        <Box sx={{ flexGrow: 1 }} />

        <Box
          sx={{
            display: 'flex',
            alignItems: 'center',
            gap: 0.5,
            mr: 1,
          }}
        >
          {isBrowseMode ? (
            <>
              {/* Search Button - Always visible (requires view permission) */}
              {canView && (
                <Tooltip title="Search/Load">
                  <IconButton
                    color="inherit"
                    onClick={onSearchClick}
                    size="small"
                  >
                    <SearchIcon />
                  </IconButton>
                </Tooltip>
              )}

              {/* Desktop Actions - Visible on medium screens and up */}
              <Box
                sx={{
                  display: { xs: 'none', sm: 'flex' },
                  alignItems: 'center',
                  gap: 0.5,
                }}
              >
                {/* Add Button - Only if user has 'A' permission */}
                {canAdd && (
                  <Tooltip title="Add New Record">
                    <IconButton
                      color="inherit"
                      onClick={() => onAction('Add')}
                      size="small"
                    >
                      <AddIcon />
                    </IconButton>
                  </Tooltip>
                )}

                {hasData && canView && (
                  <>
                    {/* Edit Button - Only if user has 'E' permission */}
                    {canEdit && (
                      <Tooltip title="Edit Current Record">
                        <IconButton
                          color="inherit"
                          onClick={() => onAction('Edit')}
                          size="small"
                        >
                          <EditIcon />
                        </IconButton>
                      </Tooltip>
                    )}

                    {/* Delete Button - Only if user has 'D' permission */}
                    {canDelete && (
                      <Tooltip title="Delete Current Record">
                        <IconButton
                          color="inherit"
                          onClick={() => onAction('Delete')}
                          size="small"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </Tooltip>
                    )}

                    {/* Manage Menu for Desktop - Only if user has 'P' (view) permission */}
                    {showManageMenu && (
                      <>
                        <Tooltip title="Manage">
                          <IconButton
                            color="inherit"
                            aria-label="manage"
                            aria-controls={
                              isManageMenuOpen ? 'manage-menu' : undefined
                            }
                            aria-haspopup="true"
                            onClick={handleManageMenuOpen}
                            size="small"
                          >
                            <MenuIcon />
                          </IconButton>
                        </Tooltip>

                        <Menu
                          id="manage-menu"
                          anchorEl={manageAnchorEl}
                          open={isManageMenuOpen}
                          onClose={handleManageMenuClose}
                          anchorOrigin={{
                            vertical: 'bottom',
                            horizontal: 'right',
                          }}
                          transformOrigin={{
                            vertical: 'top',
                            horizontal: 'right',
                          }}
                        >
                          {manageOptions.map((option) => (
                            <MenuItem
                              key={option.action}
                              onClick={() => handleMenuAction(option.action)}
                            >
                              <Box
                                sx={{
                                  display: 'flex',
                                  alignItems: 'center',
                                  gap: 1,
                                }}
                              >
                                {option.icon}
                                {option.label}
                              </Box>
                            </MenuItem>
                          ))}
                        </Menu>
                      </>
                    )}

                    {/* Print Button - Always visible if has data and view permission */}
                    <Tooltip title="Print Current Record">
                      <IconButton
                        color="inherit"
                        onClick={() => onAction('Print')}
                        size="small"
                      >
                        <PrintIcon />
                      </IconButton>
                    </Tooltip>

                    {/* Custom Button - If provided */}
                    {customButton}
                  </>
                )}
              </Box>

              {/* Mobile Menu Button - Visible on small screens */}
              <Tooltip
                title="More Actions"
                sx={{ display: { xs: 'block', sm: 'none' } }}
              >
                <IconButton
                  color="inherit"
                  aria-label="more"
                  aria-controls={
                    isActionsMenuOpen ? 'mobile-actions-menu' : undefined
                  }
                  aria-haspopup="true"
                  onClick={handleActionsMenuOpen}
                  size="small"
                >
                  <MoreVertIcon />
                </IconButton>
              </Tooltip>

              {/* Mobile Actions Menu - with Manage options directly in the list */}
              <Menu
                id="mobile-actions-menu"
                anchorEl={anchorEl}
                open={isActionsMenuOpen}
                onClose={handleActionsMenuClose}
                anchorOrigin={{
                  vertical: 'bottom',
                  horizontal: 'right',
                }}
                transformOrigin={{
                  vertical: 'top',
                  horizontal: 'right',
                }}
                MenuListProps={{
                  'aria-labelledby': 'more-actions-button',
                }}
              >
                {/* Add option in mobile menu - only if user has 'A' permission */}
                {canAdd && (
                  <MenuItem onClick={() => handleMenuAction('Add')}>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <AddIcon fontSize="small" />
                      Add New
                    </Box>
                  </MenuItem>
                )}

                {hasData && canView && (
                  <>
                    {/* Edit option in mobile menu - only if user has 'E' permission */}
                    {canEdit && (
                      <MenuItem onClick={() => handleMenuAction('Edit')}>
                        <Box
                          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                        >
                          <EditIcon fontSize="small" />
                          Edit Existing
                        </Box>
                      </MenuItem>
                    )}

                    {/* Delete option in mobile menu - only if user has 'D' permission */}
                    {canDelete && (
                      <MenuItem onClick={() => handleMenuAction('Delete')}>
                        <Box
                          sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                        >
                          <DeleteIcon fontSize="small" />
                          Delete Record
                        </Box>
                      </MenuItem>
                    )}

                    {/* Manage options directly in the mobile menu - only if user has 'P' permission */}
                    {showManageMenu &&
                      manageOptions.map((option) => (
                        <MenuItem
                          key={option.action}
                          onClick={() => handleMenuAction(option.action)}
                        >
                          <Box
                            sx={{
                              display: 'flex',
                              alignItems: 'center',
                              gap: 1,
                            }}
                          >
                            {option.icon}
                            {option.label}
                          </Box>
                        </MenuItem>
                      ))}

                    {/* Print option in mobile menu - always visible if has data */}
                    <MenuItem onClick={() => handleMenuAction('Print')}>
                      <Box
                        sx={{ display: 'flex', alignItems: 'center', gap: 1 }}
                      >
                        <PrintIcon fontSize="small" />
                        Print Record
                      </Box>
                    </MenuItem>
                  </>
                )}
              </Menu>
            </>
          ) : (
            // Edit/Add Mode Buttons
            <>
              {/* Save Button - Only if user has 'A' or 'E' permission */}
              {canSave && (
                <>
                  <Button
                    variant="contained"
                    size="small"
                    sx={{
                      bgcolor: '#27AE60',
                      '&:hover': { bgcolor: '#219E55' },
                      display: { xs: 'none', sm: 'flex' },
                    }}
                    startIcon={<SaveIcon />}
                    onClick={() => onAction('Save')}
                  >
                    {saveButtonLabel || 'Save'}
                  </Button>
                  <Tooltip title={saveButtonLabel || 'Save Record'}>
                    <IconButton
                      onClick={() => onAction('Save')}
                      size="small"
                      sx={{
                        bgcolor: '#27AE60',
                        '&:hover': { bgcolor: '#219E55' },
                        color: 'white',
                        display: { xs: 'block', sm: 'none' },
                      }}
                    >
                      <SaveIcon />
                    </IconButton>
                  </Tooltip>
                </>
              )}

              {/* Cancel Button - Always visible in edit mode */}
              <Button
                color="inherit"
                size="small"
                startIcon={<CancelIcon />}
                onClick={() => onAction('Cancel')}
                sx={{ display: { xs: 'none', sm: 'flex' } }}
              >
                Cancel
              </Button>
              <Tooltip title="Cancel">
                <IconButton
                  color="inherit"
                  onClick={() => onAction('Cancel')}
                  size="small"
                  sx={{ display: { xs: 'block', sm: 'none' } }}
                >
                  <CancelIcon />
                </IconButton>
              </Tooltip>
            </>
          )}
        </Box>

        {/* Mode Indicator */}
        <Typography
          variant="subtitle2"
          sx={{
            padding: '4px 10px',
            borderRadius: 1,
            bgcolor: isBrowseMode ? 'success.main' : 'warning.main',
            color: 'white',
            fontWeight: 'bold',
            minWidth: 80,
            textAlign: 'center',
          }}
        >
          {mode}
        </Typography>
      </Toolbar>
    </AppBar>
  );
}

export default DmTopBar;
