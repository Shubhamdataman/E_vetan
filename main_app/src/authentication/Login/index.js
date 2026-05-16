import { useState, useRef, useEffect } from 'react';
import {
  useMediaQuery,
  FormControl,
  FormLabel,
  InputAdornment,
  Typography,
} from '@mui/material';
import {
  DmTextfield,
  DmBox,
  DmCard,
  DmButton,
  LoadingIndicator,
  useDmContext,
  getUnixTimestamp,
  showToast,
  useThemeMode,
  // useAuthContext
} from '@dataman-erp/shared';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import backgroundImg from '../../assets/images/bkg1.png';
import datamanerpLogo from '../../assets/images/dataman-erp-logo.png';
import datamanLogo from '../../assets/images/dataman-logo.png';
import { useNavigate } from 'react-router-dom';
import { getpcsdata, login } from '../api';
import { useAuthContext } from '@dataman-erp/shared-ts';
// import { useAuthContext } from '../../context/AuthContext';
import { getUserPermission } from '../../pages/Services/api';
const Login = () => {
  const { mode } = useThemeMode();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setUserMenu } = useDmContext();
  const {
    setAuthData,
    setlstPLTs,
    setLstCompanys,
    setLstSites,
    setToken,
    setIsAuthenticated,
    setSelectedPLT,
    setSelectedYear,
    setSelectedSite,
  } = useAuthContext();
  const [formData, setFormData] = useState({
    userName: '',
    password: '',
    loginDate: getUnixTimestamp(),
  });
  const isMobile = useMediaQuery('(max-width:600px)');
  const userNameRef = useRef(null);
  const passwordRef = useRef(null);
  const loginButtonRef = useRef(null);

  // Focus on userName field on mount
  useEffect(() => {
    userNameRef.current?.focus();
  }, []);
  const handleKeyDown = (e, field) => {
    if (e.key === 'Enter') {
      if (field === 'userName') {
        passwordRef.current?.focus();
      } else if (field === 'password') {
        handleLogin();
      }
    }
  };

  const handleLogin = async () => {
    //  navigate('/CurrencyMaster');
    try {
      // navigate('/pos/pos-bill');
      setLoading(true);
      const trimmedData = {
        ...formData,
        userName: formData.userName.trim(),
        password: formData.password.trim(),
      };
      const responseData = await login(trimmedData);
      // // console.log('responseData', responseData);
      if (responseData?.status === 200) {
        // console.log("handleLogin -> responseData", responseData)
        setAuthData((prev) => ({
          ...prev,
          loginResponse: responseData?.data?.data,
        }));
        setIsAuthenticated(true);
        const authToken = `Bearer ${responseData?.data?.data?.token}`;
        setToken(authToken);
        showToast('success', 'Login Successfull..!');

        const responsePcsData = await getpcsdata(authToken);

        const pcsData = responsePcsData?.data?.pcsData;
        if (pcsData !== undefined && pcsData !== null) {
          setAuthData((prev) => ({ ...prev, pcsData }));
        }

        // http://192.168.6.45:6061/api/datamanerp/get-initial-pcs-data

        if (responsePcsData?.data && pcsData?.lstPLTs?.length > 1) {
          setlstPLTs(pcsData?.lstPLTs);
          setLoading(false);
          navigate('/company-name');
        } else if (pcsData?.pltSelected) {
          // let arr = [].push(pcsData?.pltSelected)
          // setlstPLTs(arr)
          // lstPLTs.push(pcsData?.pltSelected);
          setlstPLTs((prev) => [...prev, pcsData?.pltSelected]);
          setSelectedPLT(pcsData?.pltSelected);
        }
        if (responsePcsData?.data && pcsData?.lstCompanys?.length > 1) {
          setLstCompanys(pcsData?.lstCompanys);
          setLoading(false);
          navigate('/financial-year');
        } else if (pcsData?.cSelected) {
          // lstCompanys.push(pcsData?.cSelected);
          setLstCompanys((prev) => [...prev, pcsData?.cSelected]);
          setSelectedYear(pcsData?.cSelected);
        }
        if (responsePcsData?.data && pcsData?.lstSites?.length > 1) {
          setLstSites(pcsData?.lstSites);
          setLoading(false);
          navigate('/site-name');
        } else if (pcsData?.sSelected) {
          setLstSites((prev) => [...prev, pcsData?.sSelected]);
          setSelectedSite(pcsData?.sSelected);
          try {
            const permissionData = await getUserPermission(
              authToken,
              pcsData?.sSelected?.code
            );
            // console.log("permissionData~~~~main_app", permissionData);
            const mwp =
              permissionData?.userMenuList?.r_payroll?.[0]?.userMenuList;
            // console.log("mwp~~~main_app", mwp);
            setUserMenu(mwp);
            // const tempArr = Object.keys(permissionData?.userMenuList).map(
            //   (key) => {
            //     return { [key]: permissionData?.userMenuList[key] };
            //   }
            // );
            // setUserMenu(tempArr);
            setLoading(false);
            navigate('/CurrencyMaster');
          } catch (error) {
            console.error('Permission error:', error);
          }
        }
      }
      if (responseData?.status === 401 && responseData.response?.data) {
        const errorMessage = responseData.response?.data;
        showToast('error', errorMessage);
        setIsAuthenticated(false);
      }
    } catch (error) {
      console.error('Login error:', error);
      showToast('error', 'Something went wrong. Please try again later.');
    } finally {
      setLoading(false);
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const renderLoginContent = () => {
    return (
      <>
        <DmBox>
          <img
            src={datamanerpLogo}
            alt="Dataman Logo"
            style={{
              width: isMobile ? '150px' : '200px',
              zIndex: 1,
            }}
          />
        </DmBox>
        <DmBox
          sx={{
            fontSize: 14,
            marginBottom: 2,
            color: mode === 'dark' ? '#fff' : '#000',
          }}
        >
          Let's Get You Logged In
        </DmBox>

        <FormControl fullWidth sx={{ mb: 1 }}>
          <FormLabel
            sx={{
              mb: 1,
              color: mode === 'dark' ? '#fff' : '#000',
              fontSize: 14,
            }}
          >
            User Name
          </FormLabel>
          <DmTextfield
            inputRef={userNameRef}
            name="userName"
            fullWidth
            onKeyDown={(e) => handleKeyDown(e, 'userName')}
            value={formData.userName}
            onChange={(e) => handleChange(e)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <PersonIcon
                    fontSize="small"
                    sx={{ color: mode === 'dark' ? '#80cded' : '#0d5f81' }}
                  />
                </InputAdornment>
              ),
            }}
          />
        </FormControl>

        <FormControl fullWidth sx={{ my: 1 }}>
          <FormLabel
            sx={{
              mb: 1,
              color: mode === 'dark' ? '#fff' : '#000',
              fontSize: 14,
            }}
          >
            Password
          </FormLabel>
          <DmTextfield
            inputRef={passwordRef}
            name="password"
            type="password"
            fullWidth
            onKeyDown={(e) => handleKeyDown(e, 'password')}
            value={formData.password}
            onChange={(e) => handleChange(e)}
            InputProps={{
              startAdornment: (
                <InputAdornment position="start">
                  <LockIcon
                    fontSize="small"
                    sx={{ color: mode === 'dark' ? '#80cded' : '#0d5f81' }}
                  />
                </InputAdornment>
              ),
            }}
          />
        </FormControl>
        <DmBox sx={{ display: 'flex', justifyContent: 'end', width: '100%' }}>
          <Typography
            sx={{ fontSize: 12, color: mode === 'dark' ? '#fff' : '#000' }}
          >
            Forgot Password?
          </Typography>
        </DmBox>

        <DmButton
          ref={loginButtonRef}
          variant="contained"
          onClick={() => handleLogin()}
          sx={{ color: '#fff', mt: 2, fontSize: 14 }}
        >
          LOGIN
        </DmButton>
        <DmBox
          sx={{
            display: 'flex',
            alignItems: 'end',
            justifyContent: 'center',
            gap: 0.5,
            height: '100%',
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
      </>
    );
  };
  return loading ? (
    <LoadingIndicator />
  ) : isMobile ? (
    <DmCard
      sx={{
        width: '100%',
        height: '100vh',
        padding: 3,
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'center',
        alignItems: 'center',
        gap: 2,
        borderRadius: 0,
        boxSizing: 'border-box',
        overflow: 'auto',
        bgcolor: '#F2F6DF',
      }}
    >
      {renderLoginContent()}
    </DmCard>
  ) : (
    <DmBox
      sx={{
        height: '100vh',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        backgroundImage: `url(${backgroundImg})`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat',
      }}
    >
      <DmCard
        sx={{
          width: '350px',
          padding: '32px 24px 32px 24px',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'center',
          alignItems: 'center',
          gap: 2,
          borderTopRightRadius: 35,
          borderTopLeftRadius: 15,
          borderBottomRightRadius: 15,
          borderBottomLeftRadius: 35,
          borderTop: '5px solid #f3f3f3',
          borderLeft: '5px solid #f3f3f3',
          bgcolor: '#fff',
          boxShadow: '5px 5px 5px rgba(0, 0, 0, 0.2)',
        }}
      >
        {renderLoginContent()}
      </DmCard>
    </DmBox>
  );
};

export default Login;
