import { useState, useEffect, useRef, FocusEvent } from 'react';
import { TextField, TextFieldProps } from '@mui/material';
import styles from '../../shared-ts.module.css';
import { useThemeMode } from '../../context/ThemeContext';

export type DmAutosizeTextareaProps = TextFieldProps & {
  minRows?: number;
  maxRows?: number;
  autoExpand?: boolean;
};

const ROW_HEIGHT = 24;

const DmAutosizeTextarea = ({
  sx,
  disabled,
  minRows = 1,
  maxRows = 4,
  autoExpand = true,
  multiline = true,
  ...rest
}: DmAutosizeTextareaProps) => {
  const { mode } = useThemeMode();
  const [isFocused, setIsFocused] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  const textfieldClasses = [
    mode === 'light'
      ? styles.dmClassTextfieldLight
      : styles.dmClassTextfieldDark,
    disabled &&
      (mode === 'light'
        ? styles.dmClassTextfieldLightDisabled
        : styles.dmClassTextfieldDarkDisabled),
  ]
    .filter(Boolean)
    .join(' ');

  const handleFocus = (
    e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setIsFocused(true);
    rest.onFocus?.(e);
  };

  const handleBlur = (
    e: FocusEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setIsFocused(false);
    rest.onBlur?.(e);
  };

  useEffect(() => {
    if (!textareaRef.current || !autoExpand) return;

    const textarea = textareaRef.current;
    textarea.style.height = 'auto';

    const maxHeight = maxRows * ROW_HEIGHT;
    const minHeight = minRows * ROW_HEIGHT;

    textarea.style.height = isFocused
      ? `${Math.min(textarea.scrollHeight, maxHeight)}px`
      : `${minHeight}px`;
  }, [rest.value, isFocused, autoExpand, minRows, maxRows]);

  return (
    <TextField
      {...rest}
      multiline={multiline}
      className={textfieldClasses}
      fullWidth={rest.fullWidth !== false}
      size={rest.size ?? 'small'}
      autoComplete="off"
      onFocus={handleFocus}
      onBlur={handleBlur}
      disabled={disabled}
      InputProps={{
        ...rest.InputProps,
        inputRef: textareaRef,
      }}
      inputProps={{
        ...rest.inputProps,
        style: {
          resize: 'vertical',
          minHeight: `${minRows * ROW_HEIGHT}px`,
          maxHeight: `${maxRows * ROW_HEIGHT}px`,
          overflowY: isFocused ? 'auto' : 'hidden',
        },
      }}
      sx={{
        ...sx, // ✅ external sx first (higher priority)
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          backgroundColor: 'background.default',
          ...(sx as any)?.['& .MuiOutlinedInput-root'], // merge nested keys too
        },
        '& .MuiInputLabel-root': {
          fontSize: 14,
          color: 'text.fourth',
          '&.Mui-focused': { color: 'text.fourth' },
          '&.Mui-disabled': { color: 'text.disabled' },
          ...(sx as any)?.['& .MuiInputLabel-root'],
        },
      }}
    />
  );
};

export default DmAutosizeTextarea;
