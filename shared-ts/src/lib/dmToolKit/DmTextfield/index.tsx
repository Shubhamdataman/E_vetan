import { TextField, TextFieldProps } from '@mui/material';
import { useThemeMode } from '../../context/ThemeContext';
import styles from '../../shared-ts.module.css';

export type DmTextfieldProps = TextFieldProps & {
  props?: Record<string, unknown>;
};

const DmTextfield = ({
  sx,
  disabled,
  props,
  ...rest
}: DmTextfieldProps) => {
  const { mode } = useThemeMode();

  const textfieldClasses = [
    mode === 'light'
      ? styles.dmClassTextfieldLight
      : styles.dmClassTextfieldDark,
    mode === 'light' && disabled
      ? styles.dmClassTextfieldLightDisabled
      : null,
    mode === 'dark' && disabled
      ? styles.dmClassTextfieldDarkDisabled
      : null,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <TextField
      {...props}
      {...rest}
      className={textfieldClasses}
      variant={rest.variant || 'outlined'}
      fullWidth
      size="small"
      disabled={disabled}
      autoComplete="off"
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
    />
  );
};

export default DmTextfield;


