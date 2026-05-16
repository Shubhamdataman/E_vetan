import { ReactNode } from 'react';
import { Card, SxProps, Theme } from '@mui/material';
import styles from '../../shared-ts.module.css';
import { useThemeMode } from '../../context/ThemeContext';

interface DmCardProps {
  sx?: SxProps<Theme>;
  children?: ReactNode;
}

const DmCard = ({ sx = {}, children }: DmCardProps) => {
  const { mode } = useThemeMode();

  return (
    <Card
      sx={sx}
      className={mode === 'light' ? styles.dmClassCardLight : styles.dmClassCardDark}
    >
      {children}
    </Card>
  );
};

export default DmCard;
