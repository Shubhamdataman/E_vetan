import React from 'react';
import { TextField } from '@mui/material';
import styles from '../../shared.module.css';
import { useThemeMode } from '../../../../../shared/src/lib/context/ThemeContext';

const DmTextfield = ({
  name,
  label,
  variant,
  fullWidth,
  sx,
  size,
  value,
  onChange,
  onBlur,
  error,
  helperText,
  onKeyDown,
  disabled,
  required,
  inputProps,
  InputProps,
  type,
  InputLabelProps,
  onClick,
  inputRef,
  placeholder,
  rows,
  props,
  autoFocus,
}) => {
  const { mode, toggleTheme } = useThemeMode();
  const textfieldClasses = [
    mode === 'light'
      ? styles.dmClassTextfieldLight
      : styles.dmClassTextfieldDark,
    mode === 'light' && disabled ? styles.dmClassTextfieldLightDisabled : null,
    mode === 'dark' && disabled ? styles.dmClassTextfieldDarkDisabled : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <TextField
      {...props}
      className={textfieldClasses}
      label={label}
      name={name}
      type={type}
      autoFocus={autoFocus}
      variant={variant || 'outlined'}
      fullWidth={true}
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          backgroundColor: 'background.default',
        },
        '& .MuiInputLabel-root': {
          fontSize: 14,
          color: 'text.fourth',
          '&.Mui-focused': {
            color: 'text.fourth',
          },
          '&.Mui-disabled': {
            color: 'text.disabled',
          },
        },
        ...sx,
      }}
      size="small"
      value={value}
      onChange={onChange}
      onBlur={onBlur}
      error={error}
      helperText={helperText}
      onKeyDown={onKeyDown}
      disabled={disabled}
      required={required}
      autoComplete="off"
      inputProps={inputProps}
      InputProps={InputProps}
      InputLabelProps={InputLabelProps}
      onClick={onClick}
      inputRef={inputRef}
      placeholder={placeholder}
      rows={rows}
    />
  );
};

export default DmTextfield;
