import { Box, CircularProgress } from '@mui/material';

function Loader({content}) {
  return (
   <Box
             sx={{
               position: 'fixed',
               top: 0,
               left: 0,
               width: '100%',
               height: '100%',
               backgroundColor: 'rgba(0, 0, 0, 0.75)',
               display: 'flex',
               alignItems: 'center',
               justifyContent: 'center',
               zIndex: 9999,
               backdropFilter: 'blur(3px)',
             }}
           >
             <Box
               sx={{
                 display: 'flex',
                 flexDirection: 'column',
                 alignItems: 'center',
                 justifyContent: 'center',
                 backgroundColor: 'rgba(255, 255, 255, 0.1)',
                 borderRadius: '24px',
                 padding: '40px',
                 boxShadow: '0 8px 32px rgba(0, 0, 0, 0.3)',
                 border: '1px solid rgba(255, 255, 255, 0.1)',
                 animation: 'pulse 2s infinite',
                 '@keyframes pulse': {
                   '0%': {
                     boxShadow: '0 8px 32px rgba(76, 175, 80, 0.3)',
                   },
                   '50%': {
                     boxShadow: '0 8px 32px rgba(76, 175, 80, 0.6)',
                   },
                   '100%': {
                     boxShadow: '0 8px 32px rgba(76, 175, 80, 0.3)',
                   },
                 },
               }}
             >
               <CircularProgress
                 size={80}
                 thickness={4}
                 sx={{
                   color: '#4CAF50',
                   animation: 'spin 1s linear infinite',
                   '@keyframes spin': {
                     '0%': {
                       transform: 'rotate(0deg)',
                     },
                     '100%': {
                       transform: 'rotate(360deg)',
                     },
                   },
                   '& .MuiCircularProgress-circle': {
                     strokeLinecap: 'round',
                   },
                 }}
               />
               <Box
                 sx={{
                   mt: 3,
                   color: '#4CAF50',
                   fontSize: '18px',
                   fontWeight: 600,
                   textAlign: 'center',
                   textShadow: '0 2px 4px rgba(0, 0, 0, 0.5)',
                   letterSpacing: '1px',
                   animation: 'textGlow 2s infinite',
                   '@keyframes textGlow': {
                     '0%, 100%': {
                       textShadow: '0 0 10px rgba(76, 175, 80, 0.5)',
                     },
                     '50%': {
                       textShadow: '0 0 20px rgba(76, 175, 80, 0.8), 0 0 30px rgba(76, 175, 80, 0.4)',
                     },
                   },
                 }}
               >
                 Loading {content} Data...
               </Box>
               <Box
                 sx={{
                   mt: 1,
                   color: 'rgba(255, 255, 255, 0.7)',
                   fontSize: '14px',
                   textAlign: 'center',
                   maxWidth: '300px',
                 }}
               >
                 Please wait while we fetch the details
               </Box>
             </Box>
           </Box>
  )
}

export default Loader