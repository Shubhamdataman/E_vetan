import React from 'react';
import { Button } from '@mui/material';
import styles from '../../shared.module.css';
import { useThemeMode } from '../../../../../shared/src/lib/context/ThemeContext';

const DmButton = React.forwardRef(function DmButton({
  variant,
  fullWidth,
  sx = {},
  type,
  onClick,
  size,
  children,
  disabled,
}, ref) {
  const { mode, toggleTheme } = useThemeMode();
  const buttonClasses = [
    mode === 'light' ? styles.dmClassButtonLight : styles.dmClassButtonDark,
    mode === 'light' && disabled ? styles.dmClassButtonLightDisabled : null,
    mode === 'dark' && disabled ? styles.dmClassButtonDarkDisabled : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <Button
      ref={ref}
      className={buttonClasses}
      variant={variant}
      fullWidth={true}
      sx={{
        borderRadius: 2,
        ...sx,
      }}
      type={type}
      onClick={onClick}
      size={size}
      disabled={disabled}
    >
      {children}
    </Button>
  );
});

DmButton.displayName = 'DmButton'; // This helps with debugging

export default DmButton;