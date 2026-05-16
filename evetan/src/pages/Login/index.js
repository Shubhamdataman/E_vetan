import { useState, useRef, useEffect } from 'react';
import {
  useMediaQuery,
  FormControl,
  FormLabel,
  InputAdornment,
  Typography,
} from '@mui/material';
import {
  // DmTextfield,
  DmBox,
  DmCard,
  DmButton,
  LoadingIndicator,
  getUnixTimestamp,
  showToast,
  useDmContext,
} from '@dataman-erp/shared';

import { DmTextfield, useAuthContext } from '@dataman-erp/shared-ts';
import PersonIcon from '@mui/icons-material/Person';
import LockIcon from '@mui/icons-material/Lock';
import { useNavigate } from 'react-router-dom';
import {
  getCompanies,
  getpcsdata,
  getSites,
  getUserPermission,
  login,
} from './api';
const Login = () => {
  const { setUserMenu } = useDmContext();
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { setAuthData, setToken, setIsAuthenticated, setSelectedSite } =
    useAuthContext();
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
        //// console.log('pcsData', pcsData);
        const selectedPLT = pcsData?.lstPLTs?.[0]?.PLTCode;
        // // console.log("selectedPLT", selectedPLT);
        const companyDataResponse = await getCompanies(authToken, selectedPLT);
        const selectedCompany =
          companyDataResponse?.data?.lstCompanys?.[0]?.comp_Code;

        const siteDataResponse = await getSites(authToken, selectedCompany);
        const selectedSite = siteDataResponse?.data?.lstSites?.[0];
        setSelectedSite(selectedSite);
        const resUserPermission = await getUserPermission(
          authToken,
          selectedSite?.code
        );
        console.log('resUserPermission', resUserPermission);
        const mwp =
          resUserPermission?.data?.userMenuList?.r_payroll?.[0]?.userMenuList;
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
        if (resUserPermission) {
          // navigate('/ProfessionalTaxParameter');
          navigate('/master');
          // navigate('/EmployeeMaster');
          // navigate('/Leave');
          // navigate('/Loan');
          // navigate('/SalaryProcess');
          // navigate('/AttendanceRegister');
          // navigate('/salary-advance-collection');
          // navigate('/Payslip');
          // navigate('/LeaveApproval');
          // navigate('/SalaryRegister');
          // navigate('/BankAccountDetail');
          // navigate('/EmployeeRegister');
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
        <DmBox sx={{ fontSize: 14, marginBottom: 2, color: '#000' }}>
          Let's Get You Logged In
        </DmBox>

        <FormControl fullWidth sx={{ mb: 1 }}>
          <FormLabel sx={{ mb: 1, color: '#000', fontSize: 14 }}>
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
                  <PersonIcon fontSize="small" sx={{ color: '#0d5f81' }} />
                </InputAdornment>
              ),
            }}
          />
        </FormControl>

        <FormControl fullWidth sx={{ my: 1 }}>
          <FormLabel sx={{ mb: 1, color: '#000', fontSize: 14 }}>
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
                  <LockIcon fontSize="small" sx={{ color: '#0d5f81' }} />
                </InputAdornment>
              ),
            }}
          />
        </FormControl>
        <DmBox sx={{ display: 'flex', justifyContent: 'end', width: '100%' }}>
          <Typography sx={{ fontSize: 12, color: '#000' }}>
            Forgot Password?
          </Typography>
        </DmBox>

        <DmButton
          ref={loginButtonRef}
          variant="contained"
          onClick={handleLogin}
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
        ></DmBox>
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
        // backgroundImage: `url(${backgroundImg})`,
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
