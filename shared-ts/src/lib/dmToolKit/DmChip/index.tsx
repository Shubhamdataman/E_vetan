import { Chip, ChipProps, SxProps, Theme } from '@mui/material';
import { MouseEvent, ReactNode } from 'react';

interface DmChipProps {
  label: ReactNode;
  variant?: ChipProps['variant'];
  size?: ChipProps['size'];
  sx?: SxProps<Theme>;
  onClick?: (event: MouseEvent<HTMLDivElement>) => void;
  disabled?: boolean;
}

const DmChip = ({ label, variant, size, sx, onClick, disabled }: DmChipProps) => {
  return (
    <Chip
      label={label}
      variant={variant}
      size={size}
      sx={sx}
      onClick={onClick}
      disabled={disabled}
    />
  );
};

export default DmChip;
