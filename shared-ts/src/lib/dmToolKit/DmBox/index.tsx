import { Box, SxProps, Theme } from '@mui/material';
import { ReactNode } from 'react';

interface DmBoxProps {
  sx?: SxProps<Theme>;
  children?: ReactNode;
}

const DmBox = ({ sx, children }: DmBoxProps) => {
  return <Box sx={sx}>{children}</Box>;
};

export default DmBox;
