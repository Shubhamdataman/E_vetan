import { forwardRef, ReactNode } from 'react';
import { Button, ButtonProps, SxProps, Theme } from '@mui/material';
import styles from '../../shared-ts.module.css';
import { useThemeMode } from '../../context/ThemeContext';

interface DmButtonProps {
  variant?: ButtonProps['variant'];
  fullWidth?: boolean;
  sx?: SxProps<Theme>;
  type?: ButtonProps['type'];
  onClick?: ButtonProps['onClick'];
  size?: ButtonProps['size'];
  children?: ReactNode;
  disabled?: boolean;
}

const DmButton = forwardRef<HTMLButtonElement, DmButtonProps>(function DmButton(
  { variant, fullWidth = true, sx = {}, type, onClick, size, children, disabled },
  ref
) {
  const { mode } = useThemeMode();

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
      fullWidth={fullWidth}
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

DmButton.displayName = 'DmButton';

export default DmButton;
