import { Box } from '@mui/material';

function DmBox({sx, children}) {
  return (
    <Box sx={sx}>
        {children}
    </Box>
  )
}

export default DmBox