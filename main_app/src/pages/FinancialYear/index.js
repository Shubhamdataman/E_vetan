import React, { useEffect, useRef } from 'react';
import {
  Card,
  CardContent,
  CardActions,
  CardHeader,
  IconButton,
  Typography,
  Grid,
  useMediaQuery,
} from '@mui/material';
import { DmBox, DmCard, 
  // useAuthContext
 } from '@dataman-erp/shared';
import {useAuthContext} from '@dataman-erp/shared-ts'
import CalendarMonthIcon from '@mui/icons-material/CalendarMonth';
// import { useAuthContext } from '../../context/AuthContext';
import { getSites } from '../Services/api';
import { useNavigate } from 'react-router-dom';
import ArrowBackIcon from '@mui/icons-material/KeyboardArrowLeft';
import datamanLogo from '../../assets/images/dataman-logo.png';
import { format, parseISO } from 'date-fns';
const FinancialYear = () => {
  const { lstCompanys, setLstSites, token, selectedPLT,  selectedYear, setSelectedYear } = useAuthContext();
  const isMobile = useMediaQuery('(max-width:600px)');
  const navigate = useNavigate();
    const firstItemRef = useRef(null);

  useEffect(() => {
    // Focus the first item when the component mounts and lstPLTs is available
    if (lstCompanys?.length > 0 && firstItemRef.current) {
      firstItemRef.current.focus();
    }
  }, [lstCompanys]);
  const handleNext = async (payload) => {
    // // console.log("payload", payload)
    const responseData = await getSites(token, payload);
    if (responseData?.lstSites.length) {
      setLstSites(responseData?.lstSites);
      navigate('/site-name', {
        state: { selectedPLT: selectedPLT, selectedYear: selectedYear },
      });
    }
  };

  const formatDate = (dateString) => {
  if (!dateString) return '';
  try {
    return format(parseISO(dateString), 'dd-MMM-yyyy');
  } catch (error) {
    console.error('Error formatting date:', error);
    return dateString;
  }
};

  return (
    <DmBox
      sx={{
        minHeight: '100vh',
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        background:
          'linear-gradient(286deg, rgba(221,221,221,0.501), rgba(255,255,255,1) 80%)',
        overflowY: 'auto',
      }}
    >
      <DmCard
        sx={{
          width: isMobile ? '100%' : '440px',
          height: isMobile ? '100vh' : '550px',
          borderTopRightRadius: isMobile ? 0 : 35,
          borderTopLeftRadius: isMobile ? 0 : 15,
          borderBottomRightRadius: isMobile ? 0 : 15,
          borderBottomLeftRadius: isMobile ? 0 : 35,
          bgcolor: isMobile
            ? 'linear-gradient(90deg,rgba(255,255,255,0.5) 0%, rgba(255,255,255,0.9) 20%, rgba(255,255,255,0.9) 80%, rgba(255,255,255,0.5) 100%)'
            : '#fff',
          boxShadow: '5px 5px 5px rgba(0, 0, 0, 0.2)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column',
        }}
      >
        <CardHeader
          sx={{
            color: '#fff',
            bgcolor: '#0d5f81',
            width: isMobile ? '96%' : '90%',
            borderBottomRightRadius: 100,
            padding: isMobile ? '18px 10px' : '28px 16px',
          }}
          title={
            <>
              <DmBox
                sx={{
                  display: 'inline-block',
                  alignItems: 'center',
                  gap: 0,
                  verticalAlign: 'middle',
                }}
                // onClick={() => navigate('/company-name')}
              >
                <IconButton
                  sx={{
                    color: '#fff',
                    p: 1,
                    '&:hover': {
                      bgcolor: 'rgba(255,255,255,0.2)',
                    },
                  }}
                  onClick={() => navigate('/company-name')}
                >
                  <ArrowBackIcon
                    sx={{
                      width: isMobile ? 30 : 32,
                      height: isMobile ? 30 : 32,
                    }}
                  />
                </IconButton>
              </DmBox>
              <DmBox
                sx={{
                  display: 'inline-block',
                  alignItems: 'center',
                  gap: 0,
                  verticalAlign: 'middle',
                }}
              >
                <Typography
                  sx={{
                    fontSize: isMobile ? 18 : 22,
                    fontWeight: 600,
                    position: 'relative',
                    top: '2px',
                  }}
                >
                  Financial Year
                </Typography>
                <Typography
                  sx={{
                    fontSize: isMobile ? 12 : 14,
                    color: '#9db9c4',
                    position: 'relative',
                    top: '-2px',
                  }}
                >
                  {selectedPLT?.Comp_Name}
                </Typography>
              </DmBox>
            </>
          }
        />
        <CardContent
          sx={{
            my: 0,
            height: 'calc(100% - 76px)',
            overflowY: 'auto',
            scrollbarWidth: 'none',
            '&::-webkit-scrollbar': {
              width: 0,
            },
            '&:hover': {
              scrollbarWidth: 'thin',
              '&::-webkit-scrollbar': {
                width: '5px',
              },
              '&::-webkit-scrollbar-thumb': {
                backgroundColor: 'rgba(0, 0, 0, 0.3)',
                borderRadius: '4px',
              },
            },
          }}
        >
          {Array.isArray(lstCompanys) &&
            lstCompanys.map((row, index) => (
              <Card
                key={row.comp_Code}
                ref={index === 0 ? firstItemRef : null}
                tabIndex={0} // Make the card focusable
                onClick={() => {
                  setSelectedYear(row);
                  // // console.log("row?.comp", row);
                  handleNext(row?.comp_Code);
                }}
                  onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setSelectedYear(row);
                    handleNext(row?.comp_Code);
                  }
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  p: 1.5,
                  mb: 0.5,
                  cursor: 'pointer',
                  bgcolor:
                    selectedYear?.comp_Code === row.comp_Code
                      ? ' #f2f7f9'
                      : '#FFF',
                  boxShadow:
                    selectedYear?.comp_Code === row.comp_Code
                      ? '0px 4px 4px rgb(171, 208, 224)'
                      : '0px 4px 12px rgba(0, 0, 0, 0.1)',
                  borderRadius: 2,
                  border:
                    selectedYear?.comp_Code === row.comp_Code
                      ? '1px solid rgb(171, 208, 224)'
                      : '',
                  transition: 'transform 0.2s ease-in-out',
                  '&:hover': {
                    transform: 'scale(1.02)',
                    boxShadow: '0px 4px 4px rgb(171, 208, 224)',
                    bgcolor: '#f2f7f9',
                  },
                   '&:focus': {
                    outline: '2px solid #0d5f81',
                    transform: 'scale(1.02)',
                    boxShadow: '0px 4px 4px rgb(171, 208, 224)',
                    bgcolor: '#f2f7f9',
                  },
                }}
              >
                <CalendarMonthIcon
                  sx={{
                    fontSize: isMobile ? 18 : 26,
                    color: '#0d5f81',
                    mr: 2,
                  }}
                />
                <DmBox
                  sx={{
                    display: 'flex',
                    justifyContent: 'center',
                    flexDirection: 'column',
                  }}
                >
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: isMobile ? 12 : 14,
                      color: '#333',
                    }}
                  >
                    {row.cyear}
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: isMobile ? 10 : 12,
                      color: '#777',
                    }}
                  >
                    {`${formatDate(row.start_Dt)} to ${formatDate(row.end_Dt)}`}
                  </Typography>
                </DmBox>
              </Card>
            ))}
        </CardContent>
        <CardActions>
          <DmBox
            sx={{
              display: 'flex',
              alignItems: 'end',
              justifyContent: 'center',
              gap: 0.5,
              height: '100%',
              width: '100%',
            }}
          >
            <Typography sx={{ fontSize: isMobile ? 8 : 8 }}>
              Powered By
            </Typography>
            <img
              src={datamanLogo}
              alt="Dataman Logo"
              style={{ width: isMobile ? '40px' : '50px', zIndex: 1 }}
            />
          </DmBox>
        </CardActions>
      </DmCard>
    </DmBox>
  );
};

export default FinancialYear;

// onClick={() => handleNext(selectedYear)}

// <List
// sx={{
//   maxHeight: 400,
//   overflowY: 'auto',
//   px: 2,
//   pb: 2,
//   bgcolor: '#FFF',
// }}
// >
// {Array.isArray(lstCompanys) &&
//   lstCompanys.map((row) => (
//     <ListItem
//       key={row.comp_Code}
//       disablePadding
//       sx={{
//         borderRadius: 2,
//         mb: 1,
//         cursor: 'pointer',
//         boxShadow:
//           selectedYear?.comp_Code === row.comp_Code
//             ? '0px 6px 16px rgba(255, 152, 0, 0.3)'
//             : 'none',
//         bgcolor:
//           selectedYear?.comp_Code === row.comp_Code
//             ? '#FFF7E1'
//             : 'transparent',
//         transition: 'background 0.2s ease-in-out',
//         '&:hover': {
//           bgcolor: '#F9FBE7',
//         },
//       }}
//     >
//       <ListItemButton
//         onClick={() => setSelectedYear(row)}
//         sx={{ borderRadius: 2 }}
//       >
//         <ListItemIcon>
//           <CalendarMonthIcon
//             // sx={{
//             //   fontSize: 30,
//             //   color: selectedYear?.comp_Code === row.comp_Code ? '#DD6031' : '#176087',
//             // }}
//             sx={{
//               color:
//                 selectedYear?.comp_Code === row.comp_Code
//                   ? '#DD6031'
//                   : '#176087',
//             }}
//           />
//         </ListItemIcon>

//         {/* <Tooltip title={row.cyear} arrow> */}
//         <ListItemText
//           primary={
//             <Typography
//               sx={{
//                 fontWeight: 700,
//                 fontSize: isMobile ? 14 : 18,
//                 color:
//                   selectedYear?.comp_Code === row.comp_Code
//                     ? '#DD6031'
//                     : '#333',
//                 whiteSpace: 'nowrap',
//                 overflow: 'hidden',
//                 textOverflow: 'ellipsis',
//               }}
//             >
//               {row.cyear}
//             </Typography>
//           }
//           secondary={`${row.start_Dt} to ${row.end_Dt}`}
//         />
//         {/* </Tooltip> */}
//       </ListItemButton>
//     </ListItem>
//   ))}
// </List>
