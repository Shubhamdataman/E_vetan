import React, { useState, useEffect, useRef } from 'react';
import { TextField } from '@mui/material';
import styles from '../../shared.module.css';
import { useThemeMode } from '../../../../../shared/src/lib/context/ThemeContext';

const DmAutosizeTextarea = ({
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
  type = 'text',
  InputLabelProps,
  onClick,
  inputRef,
  placeholder,
  minRows = 1,
  maxRows = 4,
  autoExpand = true,
  multiline = true,
  rows = 1,
  props,
}) => {
  const { mode } = useThemeMode();
  const [isFocused, setIsFocused] = useState(false);
  const [currentRows, setCurrentRows] = useState(minRows);
  const textareaRef = useRef(null);

  const textfieldClasses = [
    mode === 'light'
      ? styles.dmClassTextfieldLight
      : styles.dmClassTextfieldDark,
    mode === 'light' && disabled ? styles.dmClassTextfieldLightDisabled : null,
    mode === 'dark' && disabled ? styles.dmClassTextfieldDarkDisabled : null,
  ]
    .filter(Boolean)
    .join(' ');

  const handleFocus = (e) => {
    setIsFocused(true);
    if (autoExpand) {
      setCurrentRows(maxRows);
    }
  };

  const handleBlur = (e) => {
    setIsFocused(false);
    if (autoExpand) {
      setCurrentRows(minRows);
    }
    if (onBlur) onBlur(e);
  };

  // Calculate textarea height based on content
  useEffect(() => {
    if (textareaRef.current && autoExpand) {
      const textarea = textareaRef.current;
      textarea.style.height = 'auto';
      
      if (isFocused) {
        // Expand when focused
        const maxHeight = maxRows * 24; // Assuming 24px per row
        textarea.style.height = `${Math.min(textarea.scrollHeight, maxHeight)}px`;
      } else {
        // Collapse when blurred
        textarea.style.height = `${minRows * 24}px`;
      }
    }
  }, [value, isFocused, autoExpand, minRows, maxRows]);

  const baseSx = {
    '& .MuiOutlinedInput-root': {
      borderRadius: 2,
      backgroundColor: 'background.default',
      transition: 'all 0.2s ease-in-out',
      '& textarea': {
        resize: 'vertical',
        minHeight: `${minRows * 24}px`,
        maxHeight: `${maxRows * 24}px`,
        overflowY: 'auto',
        transition: 'all 0.2s ease-in-out',
      },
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
  };

  return (
    <TextField
      {...props}
      className={textfieldClasses}
      label={label}
      name={name}
      type={type}
      variant={variant || 'outlined'}
      fullWidth={fullWidth !== false}
      sx={baseSx}
      size={size || 'small'}
      value={value}
      onChange={onChange}
      onFocus={handleFocus}
      onBlur={handleBlur}
      error={error}
      helperText={helperText}
      onKeyDown={onKeyDown}
      disabled={disabled}
      required={required}
      autoComplete="off"
      inputProps={{
        ...inputProps,
        style: {
          ...(inputProps?.style || {}),
          resize: 'vertical',
          minHeight: `${minRows * 24}px`,
          maxHeight: `${maxRows * 24}px`,
          overflowY: isFocused ? 'auto' : 'hidden',
          transition: 'all 0.2s ease-in-out',
        },
      }}
      InputProps={{
        ...InputProps,
        inputRef: (ref) => {
          if (inputRef) {
            if (typeof inputRef === 'function') {
              inputRef(ref);
            } else {
              inputRef.current = ref;
            }
          }
          textareaRef.current = ref;
        },
      }}
      InputLabelProps={InputLabelProps}
      onClick={onClick}
      placeholder={placeholder}
      multiline={multiline}
    //   rows={isFocused && autoExpand ? maxRows : minRows}
      maxRows={maxRows}
      minRows={minRows}
    />
  );
};

export default DmAutosizeTextarea;