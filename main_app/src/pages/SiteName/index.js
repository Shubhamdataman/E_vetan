import React, { useEffect, useState, useRef } from 'react';
import {
  Typography,
  useMediaQuery,
  Tooltip,
  IconButton,
  CardHeader,
  CardContent,
  CardActions,
  Card,
  Backdrop,
  CircularProgress,
} from '@mui/material';
import { DmBox, DmCard } from '@dataman-erp/shared';
import BusinessIcon from '@mui/icons-material/Business';
// import { useAuthContext } from '../../context/AuthContext';
import ArrowBackIcon from '@mui/icons-material/KeyboardArrowLeft';
import { useNavigate } from 'react-router-dom';
import { getUserPermission } from '../Services/api';
import {
  useDmContext,
  // useAuthContext
} from '@dataman-erp/shared';
import { useAuthContext } from '@dataman-erp/shared-ts';
import datamanLogo from '../../assets/images/dataman-logo.png';

const SiteName = () => {
  const [isLoading, setIsLoading] = useState(false);
  const {
    lstSites,
    token,
    selectedSite,
    setSelectedSite,
    selectedPLT,
    selectedYear,
  } = useAuthContext();
  const { setUserMenu, setPermissions } = useDmContext();
  const navigate = useNavigate();
  const isMobile = useMediaQuery('(max-width:600px)');
  const firstItemRef = useRef(null);

  useEffect(() => {
    // Focus the first item when the component mounts and lstPLTs is available
    if (lstSites?.length > 0 && firstItemRef.current) {
      firstItemRef.current.focus();
    }
  }, [lstSites]);
  const handleNext = async (data) => {
    try {
      setIsLoading(true);
      const responseData = await getUserPermission(token, data?.code);
      console.log('Permission Data:', responseData);
      const mwp = responseData?.userMenuList?.r_payroll?.[0]?.userMenuList;
      console.log('mwpp', mwp);
      const perms = {};
      const extractPermissions = (menuItems) => {
        menuItems?.forEach((item) => {
          perms[item.mnuName] = item.permission; // AEDP format
          if (item.userMenuList && item.userMenuList.length > 0) {
            extractPermissions(item.userMenuList);
          }
        });
      };
      extractPermissions(mwp);
      setUserMenu(mwp);
      setPermissions(perms);
      // const tempArr = Object.keys(responseData?.userMenuList).map((key) => {
      //   return { [key]: responseData?.userMenuList[key] };
      // });

      // setUserMenu(tempArr);
      navigate('/CurrencyMaster');
    } catch (error) {
      console.error('Error in handleNext:', error);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <Backdrop open={isLoading} sx={{ color: '#000', zIndex: 10 }}>
        <CircularProgress color="inherit" size="6rem" />
      </Backdrop>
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
                >
                  <IconButton
                    sx={{
                      color: '#fff',
                      p: 1,
                      '&:hover': {
                        bgcolor: 'rgba(255,255,255,0.2)',
                      },
                    }}
                    onClick={() => navigate('/financial-year')}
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
                      top: '8px',
                    }}
                  >
                    Site Name
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: isMobile ? 12 : 14,
                      display: 'inline-block',
                      color: '#9db9c4',
                      position: 'relative',
                      top: '-8px',
                    }}
                  >
                    {selectedPLT?.Comp_Name}
                    {' |'}
                  </Typography>{' '}
                  <Typography
                    sx={{
                      fontSize: isMobile ? 12 : 14,
                      display: 'inline-block',
                      color: '#9db9c4',
                      position: 'relative',
                      top: '-8px',
                    }}
                  >
                    {selectedYear?.cyear}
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
            {Array.isArray(lstSites) &&
              lstSites.map((row, index) => (
                <Card
                  key={row.code}
                  ref={index === 0 ? firstItemRef : null}
                  tabIndex={0} // Make the card focusable
                  onClick={() => {
                    setSelectedSite(row);
                    handleNext(row);
                  }}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      setSelectedSite(row);
                      handleNext(row);
                    }
                  }}
                  sx={{
                    display: 'flex',
                    alignItems: 'center',
                    p: 1.5,
                    mb: 0.5,
                    cursor: 'pointer',
                    bgcolor:
                      selectedSite?.code === row.code ? '#f2f7f9' : '#FFF',
                    boxShadow:
                      selectedSite?.code === row.code
                        ? '0px 4px 4px rgb(171, 208, 224)'
                        : '0px 4px 12px rgba(0, 0, 0, 0.1)',
                    borderRadius: 2,
                    border:
                      selectedSite?.code === row.code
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
                  <Tooltip title={row.name} arrow disableTouchListener={false}>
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
                      {row.name}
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
    </>
  );
};

export default SiteName;
