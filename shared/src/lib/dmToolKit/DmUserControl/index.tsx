import { Box, Typography, useMediaQuery } from '@mui/material';

interface UserControlItem {
  label: string;
  value: string | number;
}

interface DmUserControlProps {
  data: UserControlItem[];
}

function DmUserControl({ data }: DmUserControlProps) {
  const isMobile = useMediaQuery('(max-width:600px)');

  return (
    <Box component="footer">
      {data.map((item, index) => (
        <Box
          key={`${item.label}-${index}`}
          sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}
        >
          <Typography fontSize={isMobile ? 8 : 10} fontWeight={700}>
            {item.label}: {item.value}
          </Typography>

          {index !== data.length - 1 && (
            <Typography fontSize={isMobile ? 8 : 10} fontWeight={700}>
              |
            </Typography>
          )}
        </Box>
      ))}
    </Box>
  );
}

export default DmUserControl;
