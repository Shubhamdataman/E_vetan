import React, { useState, useEffect, useCallback, useRef } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  Autocomplete,
  Button,
  Box,
  CircularProgress,
  Alert,
  Typography,
  IconButton,
  Paper,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import ErrorIcon from '@mui/icons-material/Error';

interface RoleOption {
  name: string;
  code: string;
}

interface EmployeeData {
  [key: string]: any;
}

interface DmUserModalProps {
  open: boolean;
  onClose: () => void;
  employeeData: EmployeeData;
  config: any;
  userRoleApi: (siteCode: any, payload: any, config: any) => Promise<any>;
  userAvailableApi: (userName: string, config: any) => Promise<any>;
  onSave: (userData: {
    subCode: string;
    loginUserName: string;
    role: string;
  }) => Promise<void>;
  onCancel: () => void;
  uName: string;
}

const DmUserModal: React.FC<DmUserModalProps> = ({
  open,
  onClose,
  employeeData,
  config,
  userRoleApi,
  userAvailableApi,
  onSave,
  onCancel,
  uName,
}) => {

  const [userName, setUserName] = useState('');
  const [role, setRole] = useState<string | null>(null);
  const [roleOptions, setRoleOptions] = useState<RoleOption[]>([]);
  const [loadingRoles, setLoadingRoles] = useState(false);
  const [checkingAvailability, setCheckingAvailability] = useState(false);
  const [saving, setSaving] = useState(false);
  const [userNameError, setUserNameError] = useState('');
  const [roleError, setRoleError] = useState('');
  const [availabilityStatus, setAvailabilityStatus] = useState<
    'idle' | 'available' | 'taken' | 'moveRec'
  >('idle');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const loadingRef = useRef(false);
  const lastSearchRef = useRef('');
  useEffect(() => {
  if (open) {
    setUserName(employeeData?.loginUserName || '');
    setRole(null);
    setAvailabilityStatus('moveRec');
    setUserNameError('');
    setRoleError('');
  }
}, [open, employeeData?.loginUserName]);

  const resetForm = useCallback(() => {
    setUserName('');
    setRole(null);
    setUserNameError('');
    setRoleError('');
    setAvailabilityStatus('idle');
    setPage(0);
    setSearchQuery('');
    setRoleOptions([]);
    setHasMore(true);
    lastSearchRef.current = '';
  }, []);

  const handleClose = () => {
    resetForm();
    onClose();
    onCancel();
  };

  const checkUserNameAvailability = useCallback(
    async (name: string) => {
      if (!name.trim()) {
        setAvailabilityStatus('idle');
        setUserNameError('');
        return;
      }

      setCheckingAvailability(true);
      setUserNameError('');

      try {
        const response = await userAvailableApi(name, config);
        console.log('userAvailableApi response:', response);
        if (response?.status === 'success') {
          if (response?.data === 'true') {
            setAvailabilityStatus('available');
          }
          if (response?.data === 'false') {
            setAvailabilityStatus('taken');
            setUserNameError('Username is already taken');
          }
        }
      } catch (error) {
        setAvailabilityStatus('taken');
        setUserNameError('Error checking username availability');
      } finally {
        setCheckingAvailability(false);
      }
    },
    [config, userAvailableApi]
  );

  const debouncedCheckAvailability = useCallback(
    debounce((name: string) => {
      checkUserNameAvailability(name);
    }, 500),
    [checkUserNameAvailability]
  );

  const handleUserNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value;
    setUserName(value);
    setAvailabilityStatus('idle');
    setUserNameError('');

    if (value.trim()) {
      debouncedCheckAvailability(value);
    }
  };

  const loadRoles = useCallback(
    async (search = '', pageNum = 0, append = false) => {
      if (loadingRef.current) return;

      // Only load if modal is open and we have employeeData
      if (!open || !employeeData?.sgslSiteCode) {
        // console.log('Skipping role load - modal closed or no siteCode');
        return;
      }

      loadingRef.current = true;
      setLoadingRoles(true);

      try {
        const payload = {
          filters: search
            ? [
                {
                  field: 'name',
                  value: search,
                  operator: 'CONTAINS',
                  dataType: 'string',
                },
              ]
            : [],
          page: pageNum,
          size: 20, // Increased page size for better UX
        };

        const siteCode = employeeData.sgslSiteCode;

        const response = await userRoleApi(siteCode, payload, config);
        // console.log('userRoleApi response:', response);
        if (response?.data) {
          const newRoles = response.data;

          setRoleOptions((prev) => {
            // If search changed, replace. If appending (pagination), merge
            if (!append) {
              return newRoles;
            }

            // Avoid duplicates when appending
            const existingCodes = new Set(prev.map((r) => r.code));
            const uniqueNewRoles = newRoles.filter(
              (r: RoleOption) => !existingCodes.has(r.code)
            );
            return [...prev, ...uniqueNewRoles];
          });

          // Check if there are more pages
          setHasMore(!response.eop && newRoles.length > 0);
        }
      } catch (error) {
        console.error('Error loading roles:', error);
        setHasMore(false);
      } finally {
        setLoadingRoles(false);
        loadingRef.current = false;
      }
    },
    [config, userRoleApi, employeeData?.sgslSiteCode, open]
  );

  const handleRoleSearch = (value: string) => {
    // Only trigger if search actually changed
    if (lastSearchRef.current === value) return;

    lastSearchRef.current = value;
    setSearchQuery(value);
    setPage(0);
    setHasMore(true);
    loadRoles(value, 0, false);
  };

  const handleScroll = (event: React.SyntheticEvent) => {
    const listboxNode = event.currentTarget;
    const scrollThreshold = 50; // Load more when 50px from bottom

    if (
      listboxNode.scrollTop + listboxNode.clientHeight >=
      listboxNode.scrollHeight - scrollThreshold
    ) {
      if (hasMore && !loadingRoles) {
        const nextPage = page + 1;
        setPage(nextPage);
        loadRoles(searchQuery, nextPage, true);
      }
    }
  };

  const validateForm = () => {
    let valid = true;
    // console.log('validateForm called', availabilityStatus, role);
    if (!userName.trim()) {
      setUserNameError('Username is required');
      valid = false;
    } else if (availabilityStatus !== 'available' && availabilityStatus !== 'moveRec') {
      setUserNameError('Please check username availability');
      valid = false;
    }

    if (!role) {
      setRoleError('Role is required');
      valid = false;
    }

    return valid;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setSaving(true);
    try {
      await onSave({
        subCode: employeeData.subCode,
        loginUserName: userName.trim(),
        role: role!,
      });
      resetForm();
      onClose();
    } catch (error) {
      console.error('Error in save:', error);
    } finally {
      setSaving(false);
    }
  };

  useEffect(() => {
    if (open && employeeData?.sgslSiteCode) {
      // console.log('Modal opened with employeeData:', employeeData);
      loadRoles('', 0, false);
    }
  }, [open, employeeData?.sgslSiteCode]);

  useEffect(() => {
    return () => {
      debouncedCheckAvailability.cancel();
    };
  }, [debouncedCheckAvailability]);

  return (
    <Dialog
      open={open}
      onClose={(event, reason) => {
        // Prevent closing on backdrop click or escape key
        if (reason === 'backdropClick' || reason === 'escapeKeyDown') {
          return;
        }
        handleClose();
      }}
      maxWidth="xs"
      fullWidth
      disableEscapeKeyDown
      PaperProps={{
        sx: {
          borderRadius: 2,
          maxWidth: 400,
        },
      }}
    >
      <DialogTitle
        sx={{
          pb: 1,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          bgcolor: 'primary.main',
          color: 'white',
        }}
      >
        <Typography variant="h6" component="div">
          Create User
        </Typography>
      </DialogTitle>

      <DialogContent sx={{ pt: 3, pb: 1 }}>
        <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2 }}>
          {/* SubCode Display */}
          <Paper
            elevation={0}
            sx={{
              p: 1.5,
              bgcolor: 'grey.50',
              borderRadius: 1,
              border: '1px solid',
              borderColor: 'grey.200',
            }}
          >
            {employeeData?.name && (
              <>
                <Typography
                  variant="caption"
                  color="text.secondary"
                  display="block"
                  sx={{ mt: 1, mb: 0.5 }}
                >
                  Employee Name
                </Typography>
                <Typography variant="body2" fontWeight={600}>
                  {employeeData.name}
                </Typography>
              </>
            )}
          </Paper>

          {/* Username Field */}
          <Box>
            <TextField
              fullWidth
              label="Username"
              value={userName}
              onChange={handleUserNameChange}
              onBlur={() => {
                if (userName.trim()) {
                  checkUserNameAvailability(userName);
                }
              }}
              error={!!userNameError}
              helperText={userNameError}
              size="small"
              disabled={saving || employeeData?.loginUserName !== ''}
              inputProps={{ maxLength: 10 }}
              InputProps={{
                endAdornment: (
                  <>
                    {checkingAvailability && <CircularProgress size={20} />}
                    {availabilityStatus === 'available' && (
                      <CheckCircleIcon color="success" fontSize="small" />
                    )}
                    {availabilityStatus === 'taken' && (
                      <ErrorIcon color="error" fontSize="small" />
                    )}
                  </>
                ),
              }}
            />
          </Box>

          {/* Role Autocomplete */}
          <Box>
            <Autocomplete
              options={roleOptions}
              getOptionLabel={(option) => option.name}
              value={roleOptions.find((opt) => opt.name === role) || null}
              disabled={saving}
              onChange={(_, newValue) => {
                setRole(newValue?.name || null);
                setRoleError('');
              }}
              onInputChange={(_, value, reason) => {
                // Only trigger search on user input, not on reset/clear
                if (reason === 'input') {
                  handleRoleSearch(value);
                }
              }}
              ListboxProps={{
                onScroll: handleScroll,
                style: { maxHeight: 250 },
              }}
              loading={loadingRoles}
              size="small"
              renderInput={(params) => (
                <TextField
                  {...params}
                  label="Select Role"
                  error={!!roleError}
                  helperText={roleError}
                  InputProps={{
                    ...params.InputProps,
                    endAdornment: (
                      <>
                        {loadingRoles ? (
                          <CircularProgress color="inherit" size={20} />
                        ) : null}
                        {params.InputProps.endAdornment}
                      </>
                    ),
                  }}
                />
              )}
              renderOption={(props, option) => (
                <li {...props} key={option.code}>
                  <Typography variant="body2">{option.name}</Typography>
                </li>
              )}
              PaperComponent={(props) => (
                <Paper
                  {...props}
                  elevation={8}
                  sx={{
                    mt: 0.5,
                    '& .MuiAutocomplete-listbox': { py: 0 },
                  }}
                />
              )}
              noOptionsText={
                loadingRoles ? 'Loading roles...' : 'No roles found'
              }
            />
            {hasMore && !loadingRoles && roleOptions.length > 0 && (
              <Typography
                variant="caption"
                color="text.secondary"
                sx={{ mt: 0.5, display: 'block' }}
              >
                Scroll down to load more roles
              </Typography>
            )}
          </Box>
        </Box>
      </DialogContent>

      <DialogActions sx={{ px: 3, pb: 2, pt: 1 }}>
        <Button
          onClick={handleClose}
          variant="outlined"
          size="small"
          disabled={saving}
        >
          Cancel
        </Button>
        <Button
          onClick={handleSave}
          variant="contained"
          size="small"
          // disabled={ availabilityStatus !== 'available' || !role}
          startIcon={saving ? <CircularProgress size={16} /> : null}
        >
          {saving ? 'Creating...' : 'Create User'}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

// Debounce utility function
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): ((...args: Parameters<T>) => void) & { cancel: () => void } {
  let timeout: NodeJS.Timeout;

  const debounced = (...args: Parameters<T>) => {
    clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };

  debounced.cancel = () => {
    clearTimeout(timeout);
  };

  return debounced;
}

export default DmUserModal;
