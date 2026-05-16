import React, { useState, useCallback, useMemo } from 'react';
import {
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  TextField,
  Typography,
  IconButton,
  InputAdornment,
  Stack,
  Alert,
  LinearProgress,
  useTheme,
  useMediaQuery,
  Container,
} from '@mui/material';
import {
  Visibility,
  VisibilityOff,
  CheckCircle,
  ErrorOutline,
  LockOutlined,
} from '@mui/icons-material';
import { DmTextfield, showToast, useAuthContext } from '@dataman-erp/shared-ts';
import { resetPassword } from '../api';
import { useNavigate } from 'react-router-dom';

// interface PasswordStrength {
//   score: number;
//   label: string;
//   color: string;
// }

interface FormState {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
  showOldPassword: boolean;
  showNewPassword: boolean;
  showConfirmPassword: boolean;
}

interface Errors {
  oldPassword?: string;
  newPassword?: string;
  confirmPassword?: string;
}

// Password Strength Calculator
// const calculatePasswordStrength = (password: string): PasswordStrength => {
//   let score = 0;

//   if (!password) return { score: 0, label: '', color: 'error' };

//   if (password.length >= 8) score++;
//   if (password.length >= 12) score++;
//   if (/[a-z]/.test(password) && /[A-Z]/.test(password)) score++;
//   if (/\d/.test(password)) score++;
//   if (/[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/.test(password)) score++;

//   const strengths: PasswordStrength[] = [
//     { score: 0, label: '', color: 'error' },
//     { score: 1, label: 'Weak', color: 'error' },
//     { score: 2, label: 'Fair', color: 'warning' },
//     { score: 3, label: 'Good', color: 'warning' },
//     { score: 4, label: 'Strong', color: 'success' },
//     { score: 5, label: 'Very Strong', color: 'success' },
//   ];

//   return strengths[score] || strengths[0];
// };

const ChangePassword: React.FC = () => {
  const navigate = useNavigate();
  const { authData, token } = useAuthContext();
  const config = {
    headers: {
      Authorization: token || '',
    },
  };
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const [formData, setFormData] = useState<FormState>({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
    showOldPassword: false,
    showNewPassword: false,
    showConfirmPassword: false,
  });

  const [errors, setErrors] = useState<Errors>({});
  const [successMessage, setSuccessMessage] = useState('');
  const [loading, setLoading] = useState(false);

  // Pure validation functions - do NOT update state
  const validateOldPasswordPure = useCallback(
    (value: string): string | undefined => {
      if (!value.trim()) {
        return 'Old password is required';
      }
      return undefined;
    },
    []
  );

  const validateNewPasswordPure = useCallback(
    (value: string): string | undefined => {
      if (!value.trim()) {
        return 'New password is required';
      }
      // if (value.length < 8) {
      //   return 'Password must be at least 8 characters';
      // }
      // if (!/[a-z]/.test(value) || !/[A-Z]/.test(value)) {
      //   return 'Password must contain uppercase and lowercase letters';
      // }
      // if (!/\d/.test(value)) {
      //   return 'Password must contain at least one number';
      // }
      return undefined;
    },
    []
  );

  const validateConfirmPasswordPure = useCallback(
    (value: string, newPass: string): string | undefined => {
      if (!value.trim()) {
        return 'Please confirm your password';
      }
      if (value !== newPass) {
        return 'Passwords do not match';
      }
      return undefined;
    },
    []
  );

  // Handle input change with validation
  const handleInputChange =
    (field: keyof FormState) =>
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const value = event.target.value;
      setFormData((prev) => ({ ...prev, [field]: value }));
      setSuccessMessage('');

      // Real-time validation - update errors
      if (field === 'oldPassword') {
        const error = validateOldPasswordPure(value);
        setErrors((prev) => ({ ...prev, oldPassword: error }));
      }
      if (field === 'newPassword') {
        const error = validateNewPasswordPure(value);
        setErrors((prev) => ({ ...prev, newPassword: error }));
      }
      if (field === 'confirmPassword') {
        const error = validateConfirmPasswordPure(value, formData.newPassword);
        setErrors((prev) => ({ ...prev, confirmPassword: error }));
      }
    };

  // Toggle password visibility
  const togglePasswordVisibility = useCallback(
    (field: 'showOldPassword' | 'showNewPassword' | 'showConfirmPassword') => {
      setFormData((prev) => ({ ...prev, [field]: !prev[field] }));
    },
    []
  );

  // Check if form is valid - pure function, no state updates
  const isFormValid = useMemo(() => {
    const oldPasswordError = validateOldPasswordPure(formData.oldPassword);
    const newPasswordError = validateNewPasswordPure(formData.newPassword);
    const confirmPasswordError = validateConfirmPasswordPure(
      formData.confirmPassword,
      formData.newPassword
    );

    return !oldPasswordError && !newPasswordError && !confirmPasswordError;
  }, [
    formData,
    validateOldPasswordPure,
    validateNewPasswordPure,
    validateConfirmPasswordPure,
  ]);

  // Handle form submission
  const handleSubmit = async (event: React.FormEvent) => {
    event.preventDefault();

    if (!isFormValid) {
      return;
    }

    setLoading(true);
    try {
      const queryParams = {
        newPassword: formData.newPassword,
        oldPassword: formData.oldPassword,
        userName: authData.pcsData.userName || '',
        confirmNewPassword: formData.confirmPassword,
      };
      // Simulate API call
      const response = await resetPassword(queryParams, config);
      // console.log('handleSubmitresponse: ', response);
      if (response.data.status === 'success') {
        showToast('success', 'Password changed successfully!');
        setFormData({
          oldPassword: '',
          newPassword: '',
          confirmPassword: '',
          showOldPassword: false,
          showNewPassword: false,
          showConfirmPassword: false,
        });
        setErrors({});
        navigate(-1);
      }

      //   setSuccessMessage('✓ Password changed successfully!');
    } catch (error) {
      setErrors({
        oldPassword:
          error instanceof Error ? error.message : 'Failed to change password',
      });
    } finally {
      setLoading(false);
    }
  };

  // Calculate password strength
  //   const passwordStrength = calculatePasswordStrength(formData.newPassword);

  // Check if passwords match
  const isPasswordsMatching =
    formData.newPassword && formData.newPassword === formData.confirmPassword;

  return (
    <Container maxWidth="sm" sx={{ py: { xs: 3, sm: 6 } }}>
      <Card
        sx={{
          borderRadius: '16px',
          boxShadow:
            theme.palette.mode === 'light'
              ? '0 10px 32px rgba(0, 0, 0, 0.08)'
              : '0 10px 32px rgba(0, 0, 0, 0.3)',
          overflow: 'hidden',
          border: `1px solid ${
            theme.palette.mode === 'light' ? '#e2e8f0' : '#334155'
          }`,
        }}
      >
        {/* Header */}
        <CardHeader
          avatar={
            <Box
              sx={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                width: 48,
                height: 48,
                borderRadius: '12px',
                background: 'linear-gradient(135deg, #64748b 0%, #475569 100%)',
              }}
            >
              <LockOutlined sx={{ color: 'white', fontSize: 24 }} />
            </Box>
          }
          title={
            <Typography
              variant="h6"
              sx={{
                fontWeight: 700,
                fontSize: { xs: '18px', sm: '20px' },
                color: theme.palette.mode === 'light' ? '#1e293b' : '#f1f5f9',
              }}
            >
              Change Password
            </Typography>
          }
          subheader={
            <Typography
              variant="body2"
              sx={{
                color: theme.palette.mode === 'light' ? '#64748b' : '#cbd5e1',
                mt: 0.5,
              }}
            >
              Update your password to keep your account secure
            </Typography>
          }
          sx={{
            pb: 3,
            background:
              theme.palette.mode === 'light'
                ? 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)'
                : 'linear-gradient(135deg, #1e293b 0%, #0f172a 100%)',
          }}
        />

        {/* Content */}
        <CardContent sx={{ pt: 4, pb: 4 }}>
          <Box component="form" onSubmit={handleSubmit}>
            <Stack spacing={3}>
              {/* Success Message */}
              {/* {successMessage && (
                <Alert
                  severity="success"
                  icon={<CheckCircle sx={{ fontSize: 20 }} />}
                  sx={{
                    borderRadius: '10px',
                    backgroundColor: 'rgba(34, 197, 94, 0.1)',
                    color: '#16a34a',
                    border: '1px solid rgba(34, 197, 94, 0.3)',
                    '& .MuiAlert-icon': {
                      color: '#16a34a',
                    },
                  }}
                >
                  {successMessage}
                </Alert>
              )} */}

              {/* Error Message */}
              {errors.oldPassword && (
                <Alert
                  severity="error"
                  icon={<ErrorOutline sx={{ fontSize: 20 }} />}
                  sx={{
                    borderRadius: '10px',
                    backgroundColor: 'rgba(239, 68, 68, 0.1)',
                    color: '#dc2626',
                    border: '1px solid rgba(239, 68, 68, 0.3)',
                    '& .MuiAlert-icon': {
                      color: '#dc2626',
                    },
                  }}
                >
                  {errors.oldPassword}
                </Alert>
              )}

              {/* Old Password Field */}
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    mb: 1,
                    fontWeight: 600,
                    color:
                      theme.palette.mode === 'light' ? '#1e293b' : '#f1f5f9',
                  }}
                >
                  Old Password
                </Typography>
                <DmTextfield
                  type={formData.showOldPassword ? 'text' : 'password'}
                  placeholder="Enter your current password"
                  value={formData.oldPassword}
                  onChange={handleInputChange('oldPassword')}
                  error={!!errors.oldPassword}
                  helperText={errors.oldPassword}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            togglePasswordVisibility('showOldPassword')
                          }
                          edge="end"
                          tabIndex={-1}
                          onMouseDown={(e) => e.preventDefault()}
                          sx={{
                            color:
                              theme.palette.mode === 'light'
                                ? '#64748b'
                                : '#94a3b8',
                            '&:hover': {
                              bgcolor:
                                theme.palette.mode === 'light'
                                  ? 'rgba(100, 116, 139, 0.08)'
                                  : 'rgba(148, 163, 184, 0.1)',
                            },
                          }}
                        >
                          {formData.showOldPassword ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* New Password Field */}
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    mb: 1,
                    fontWeight: 600,
                    color:
                      theme.palette.mode === 'light' ? '#1e293b' : '#f1f5f9',
                  }}
                >
                  New Password
                </Typography>
                <DmTextfield
                  type={formData.showNewPassword ? 'text' : 'password'}
                  placeholder="Create a strong password"
                  value={formData.newPassword}
                  onChange={handleInputChange('newPassword')}
                  error={!!errors.newPassword}
                  helperText={errors.newPassword}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            togglePasswordVisibility('showNewPassword')
                          }
                          edge="end"
                          tabIndex={-1}
                          onMouseDown={(e) => e.preventDefault()}
                          sx={{
                            color:
                              theme.palette.mode === 'light'
                                ? '#64748b'
                                : '#94a3b8',
                            '&:hover': {
                              bgcolor:
                                theme.palette.mode === 'light'
                                  ? 'rgba(100, 116, 139, 0.08)'
                                  : 'rgba(148, 163, 184, 0.1)',
                            },
                          }}
                        >
                          {formData.showNewPassword ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />

                {/* Password Strength Indicator */}
                {/* {formData.newPassword && (
                  <Box sx={{ mt: 2 }}>
                    <Box
                      sx={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        mb: 1,
                      }}
                    >
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 600,
                          color: theme.palette.mode === 'light' ? '#64748b' : '#cbd5e1',
                        }}
                      >
                        Password Strength
                      </Typography>
                      <Typography
                        variant="caption"
                        sx={{
                          fontWeight: 700,
                          color:
                            passwordStrength.color === 'error'
                              ? '#ef4444'
                              : passwordStrength.color === 'warning'
                                ? '#f59e0b'
                                : '#22c55e',
                        }}
                      >
                        {passwordStrength.label}
                      </Typography>
                    </Box>
                    <LinearProgress
                      variant="determinate"
                      value={(passwordStrength.score / 5) * 100}
                      sx={{
                        height: 6,
                        borderRadius: '3px',
                        backgroundColor:
                          theme.palette.mode === 'light' ? '#e2e8f0' : '#334155',
                        '& .MuiLinearProgress-bar': {
                          borderRadius: '3px',
                          backgroundColor:
                            passwordStrength.color === 'error'
                              ? '#ef4444'
                              : passwordStrength.color === 'warning'
                                ? '#f59e0b'
                                : '#22c55e',
                        },
                      }}
                    />
                  </Box>
                )} */}
              </Box>

              {/* Confirm Password Field */}
              <Box>
                <Typography
                  variant="subtitle2"
                  sx={{
                    mb: 1,
                    fontWeight: 600,
                    color:
                      theme.palette.mode === 'light' ? '#1e293b' : '#f1f5f9',
                    display: 'flex',
                    alignItems: 'center',
                    gap: 1,
                  }}
                >
                  Confirm Password
                  {isPasswordsMatching && (
                    <CheckCircle
                      sx={{
                        fontSize: 18,
                        color: '#22c55e',
                      }}
                    />
                  )}
                </Typography>
                <DmTextfield
                  type={formData.showConfirmPassword ? 'text' : 'password'}
                  placeholder="Re-enter your new password"
                  value={formData.confirmPassword}
                  onChange={handleInputChange('confirmPassword')}
                  error={!!errors.confirmPassword}
                  helperText={errors.confirmPassword}
                  InputProps={{
                    endAdornment: (
                      <InputAdornment position="end">
                        <IconButton
                          onClick={() =>
                            togglePasswordVisibility('showConfirmPassword')
                          }
                          edge="end"
                          tabIndex={-1}
                          onMouseDown={(e) => e.preventDefault()}
                          sx={{
                            color:
                              theme.palette.mode === 'light'
                                ? '#64748b'
                                : '#94a3b8',
                            '&:hover': {
                              bgcolor:
                                theme.palette.mode === 'light'
                                  ? 'rgba(100, 116, 139, 0.08)'
                                  : 'rgba(148, 163, 184, 0.1)',
                            },
                          }}
                        >
                          {formData.showConfirmPassword ? (
                            <VisibilityOff />
                          ) : (
                            <Visibility />
                          )}
                        </IconButton>
                      </InputAdornment>
                    ),
                  }}
                />
              </Box>

              {/* Action Buttons */}
              <Stack
                direction={{ xs: 'column', sm: 'row' }}
                spacing={2}
                sx={{ mt: 4 }}
              >
                <Button
                  variant="outlined"
                  fullWidth={isMobile}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 600,
                    borderRadius: '10px',
                    py: 1.5,
                    borderColor:
                      theme.palette.mode === 'light' ? '#cbd5e1' : '#475569',
                    color:
                      theme.palette.mode === 'light' ? '#475569' : '#cbd5e1',
                    '&:hover': {
                      borderColor:
                        theme.palette.mode === 'light' ? '#94a3b8' : '#64748b',
                      bgcolor:
                        theme.palette.mode === 'light'
                          ? 'rgba(100, 116, 139, 0.04)'
                          : 'rgba(100, 116, 139, 0.1)',
                    },
                  }}
                  onClick={() => {
                    setFormData({
                      oldPassword: '',
                      newPassword: '',
                      confirmPassword: '',
                      showOldPassword: false,
                      showNewPassword: false,
                      showConfirmPassword: false,
                    });
                    navigate(-1);
                  }}
                >
                  Cancel
                </Button>

                <Button
                  variant="contained"
                  fullWidth={isMobile}
                  disabled={!isFormValid || loading}
                  sx={{
                    textTransform: 'none',
                    fontWeight: 700,
                    borderRadius: '10px',
                    py: 1.5,
                    background: !isFormValid
                      ? theme.palette.mode === 'light'
                        ? '#cbd5e1'
                        : '#475569'
                      : 'linear-gradient(135deg, #64748b 0%, #475569 100%)',
                    color: 'white',
                    cursor: !isFormValid ? 'not-allowed' : 'pointer',
                    transition: 'all 0.3s ease',
                    '&:hover:not(:disabled)': {
                      transform: 'translateY(-2px)',
                      boxShadow: '0 8px 16px rgba(100, 116, 139, 0.3)',
                    },
                    '&:active:not(:disabled)': {
                      transform: 'translateY(0)',
                    },
                  }}
                  onClick={handleSubmit}
                >
                  {loading ? 'Saving...' : 'Save Password'}
                </Button>
              </Stack>
            </Stack>
          </Box>
        </CardContent>
      </Card>
    </Container>
  );
};

export default ChangePassword;
