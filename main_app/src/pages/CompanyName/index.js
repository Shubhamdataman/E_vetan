import React, { useEffect, useRef } from 'react';
import {
  Card,
  CardContent,
  CardHeader,
  Tooltip,
  Typography,
  useMediaQuery,
  IconButton,
  CardActions,
} from '@mui/material';
import { DmBox, DmCard, showToast,
  //  useAuthContext
   } from '@dataman-erp/shared';
import {useAuthContext} from '@dataman-erp/shared-ts'
// import { useAuthContext } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getCompanies } from '../Services/api';
import BusinessIcon from '@mui/icons-material/Business';
import datamanLogo from '../../assets/images/dataman-logo.png';

const CompanyName = () => {
  const { lstPLTs, setLstCompanys, token, selectedPLT, setSelectedPLT } =
    useAuthContext();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:600px)');
  const firstItemRef = useRef(null);

  useEffect(() => {
    // Focus the first item when the component mounts and lstPLTs is available
    if (lstPLTs?.length > 0 && firstItemRef.current) {
      firstItemRef.current.focus();
    }
  }, [lstPLTs]);

  const handleNext = async (payload) => {
    const responseData = await getCompanies(token, payload);
    if (responseData?.lstCompanys.length) {
      setLstCompanys(responseData?.lstCompanys);
      navigate('/financial-year', { state: { selectedPLT: selectedPLT } });
    } else {
      showToast('error', 'No companies found for selected PLT');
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
            <DmBox sx={{ display: 'flex', alignItems: 'center', gap: 0 }}>
              {/* <IconButton
                sx={{
                  color: '#fff',
                  p: 1,
                  '&:hover': {
                    bgcolor: 'rgba(255,255,255,0.2)',
                  },
                }}
              >
                <ArrowBackIcon
                  sx={{ width: isMobile ? 30 : 32, height: isMobile ? 30 : 32 }}
                />
              </IconButton> */}
              <Typography
                sx={{
                  fontSize: isMobile ? 18 : 22,
                  fontWeight: 600,
                }}
              >
                Company Name
              </Typography>
            </DmBox>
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
          {Array.isArray(lstPLTs) &&
            lstPLTs.map((row, index) => (
              <Card
                key={row.PLTCode}
                ref={index === 0 ? firstItemRef : null}
                tabIndex={0} // Make the card focusable
                onClick={() => {
                  setSelectedPLT(row);
                  handleNext(row?.PLTCode);
                }}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    setSelectedPLT(row);
                    handleNext(row?.PLTCode);
                  }
                }}
                sx={{
                  display: 'flex',
                  alignItems: 'center',
                  p: 1.5,
                  mb: 0.5,
                  cursor: 'pointer',
                  bgcolor:
                    selectedPLT?.PLTCode === row.PLTCode ? '#f2f7f9' : '#FFF',
                  boxShadow:
                    selectedPLT?.PLTCode === row.PLTCode
                      ? '0px 4px 4px rgb(171, 208, 224)'
                      : '0px 4px 12px rgba(0, 0, 0, 0.1)',
                  borderRadius: 2,
                  border:
                    selectedPLT?.PLTCode === row.PLTCode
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
                <BusinessIcon
                  sx={{
                    fontSize: isMobile ? 18 : 26,
                    color: '#0d5f81',
                    mr: 2,
                  }}
                />
                <Tooltip title={row.Comp_Name} arrow disableTouchListener={false}>
                  <Typography
                    sx={{
                      fontWeight: 700,
                      fontSize: isMobile ? 12 : 14,
                      color: '#333',
                      maxWidth: '100%',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}
                  >
                    {row.Comp_Name}
                  </Typography>
                </Tooltip>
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

export default CompanyName;
