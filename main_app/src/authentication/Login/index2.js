// import React, { useState } from 'react';
// import {
//   Button,
//   useMediaQuery,
//   FormControl,
//   FormLabel,
//   InputAdornment,
//   Typography,
// } from '@mui/material';
// import { DmTextfield, DmBox, DmCard } from '@dataman-erp/shared';
// import PersonIcon from '@mui/icons-material/Person';
// import LockIcon from '@mui/icons-material/Lock';
// import { useNavigate } from 'react-router-dom';

// const Login = () => {
//   const navigate = useNavigate()
//   const [username, setUsername] = useState('');
//   const [password, setPassword] = useState('');
//   const isMobile = useMediaQuery('(max-width:600px)');

//   const handleLogin = () => {
//     // console.log('Logging in with:', { username, password });
//     navigate('/company-name')
//   };

//   return (
//     <DmBox
//       sx={{
//         height: 'calc(100vh - 16px)',
//         display: 'flex',
//         justifyContent: 'center',
//         alignItems: 'center',
//       }}
//     >
//       <DmCard
//         sx={{
//           width: isMobile ? '90%' : '400px',
//           height: 'auto',
//           padding: 5,
//           display: 'flex',
//           flexDirection: 'column',
//           justifyContent:'center',
//           alignItems:'center',
//           gap: 3,
//           borderRadius: 2,
//           boxShadow: 5,
//         }}
//       >
//         {/* <Typography sx={{color:'#ff9800', fontWeight: 700, fontSize: 24}}>
//           Dataman ERP
//         </Typography> */}
//         <FormControl fullWidth>
//           <FormLabel sx={{ mb: 1 }}>Username</FormLabel>
//           <DmTextfield
//             fullWidth
//             value={username}
//             onChange={(e) => setUsername(e.target.value)}
//             InputProps={{
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <PersonIcon fontSize="small" />
//                 </InputAdornment>
//               ),
//               sx: {
//                 borderRadius: 2,
//               },
//             }}
//           />
//         </FormControl>
//         <FormControl fullWidth>
//           <FormLabel sx={{ mb: 1 }}>Password</FormLabel>
//           <DmTextfield
//             type="password"
//             fullWidth
//             value={password}
//             onChange={(e) => setPassword(e.target.value)}
//             InputProps={{
//               startAdornment: (
//                 <InputAdornment position="start">
//                   <LockIcon fontSize="small" />
//                 </InputAdornment>
//               ),
//               sx: {
//                 borderRadius: 2,
//               },
//             }}
//           />
//         </FormControl>
//         <Button
//           variant="contained"
//           onClick={handleLogin}
//           sx={{
//             bgcolor: '#779CAB',
//             color: '#fff',
//             width: '100%',
//             borderRadius: 2,
//             mx: 'auto',
//             mt: 3,
//           }}
//         >
//           Login
//         </Button>
//       </DmCard>
//     </DmBox>
//   );
// };

// export default Login;
