import {
  Box,
  CircularProgress,
  Dialog,
  DialogTitle,
  IconButton,
  DialogContent,
  Grid,
  Snackbar,
  Alert,
} from '@mui/material';
import CheckIcon from '@mui/icons-material/Check';
import CloseIcon from '@mui/icons-material/Close';
import { useState, ChangeEvent } from 'react';
import DmTextfield from '../DmTextfield';

/* ---------------------------------- */
/* Types */
/* ---------------------------------- */

interface PartyFormData {
  subCode: string;
  name: string;
  siteCode: string;
  legalName: string;
  displayName: string;
  tradeName: string;
  gstin: string;
  gstinDate: string;
  transporterId: string;
  gstCountryCode: string;
  adPlaceOfBusinessSNo: string;
  adPlaceOfBusinessName: string;
  address1: string;
  address2: string;
  cityCode: string;
  cityName: string;
  districtCode: string;
  districtName: string;
  stateCode: string;
  stateName: string;
  countryCode: string;
  countryName: string;
  stateNumericCode: string;
  pinCode: string;
  mobile: string;
  phone: string;
  email: string;
  pan: string;
  tan: string;
}

interface SnackbarState {
  open: boolean;
  message: string;
  severity: 'success' | 'error' | 'warning' | 'info';
}

interface PartyTransInfoPopUpProps {
  title: string;
  open: boolean;
  initialData?: Partial<PartyFormData>;
  onClose: (value: boolean) => void;
  handleSubmit: (
    event: React.MouseEvent<HTMLButtonElement> | React.FormEvent<HTMLFormElement>,
    data: PartyFormData
  ) => void;
}

/* ---------------------------------- */
/* Component */
/* ---------------------------------- */

function PartyTransInfoPopUp({
  title,
  open,
  onClose,
  handleSubmit,
  initialData = {},
}: PartyTransInfoPopUpProps) {
  const [formData, setFormData] = useState<PartyFormData>({
    subCode: '',
    name: '',
    siteCode: '',
    legalName: '',
    displayName: '',
    tradeName: '',
    gstin: '',
    gstinDate: '',
    transporterId: '',
    gstCountryCode: '',
    adPlaceOfBusinessSNo: '',
    adPlaceOfBusinessName: '',
    address1: '',
    address2: '',
    cityCode: '',
    cityName: '',
    districtCode: '',
    districtName: '',
    stateCode: '',
    stateName: '',
    countryCode: '',
    countryName: '',
    stateNumericCode: '',
    pinCode: '',
    mobile: '',
    phone: '',
    email: '',
    pan: '',
    tan: '',
    ...initialData,
  });

  const userVisible = false;
  const [loading, setLoading] = useState(false);

  const [snackbar, setSnackbar] = useState<SnackbarState>({
    open: false,
    message: '',
    severity: 'success',
  });

  /* ---------------------------------- */
  /* Handlers */
  /* ---------------------------------- */

  const handleChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleCloseSnackbar = () => {
    setSnackbar((prev) => ({ ...prev, open: false }));
  };

  /* ---------------------------------- */
  /* JSX */
  /* ---------------------------------- */

  return (
    <>
      <Dialog open={open} onClose={() => onClose(false)} maxWidth="md" fullWidth>
        <DialogTitle
          sx={{
            padding: '8px 24px',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            fontWeight: 600,
          }}
        >
          {title}
          <Box>
            <IconButton
              color="primary"
              disabled={loading}
              onClick={(e) => handleSubmit(e, formData)}
            >
              {loading ? <CircularProgress size={20} /> : <CheckIcon />}
            </IconButton>

            <IconButton
              color="error"
              disabled={loading}
              onClick={() => onClose(false)}
            >
              <CloseIcon />
            </IconButton>
          </Box>
        </DialogTitle>

        <DialogContent
          sx={{
            backgroundColor: 'background.default',
            p: '20px 10px !important',
            paddingTop: '0px !important',
            boxShadow: 'inset 0px 0px 5px #ccc',
            borderRadius: '4px',
          }}
        >
          {loading ? (
            <Box display="flex" justifyContent="center" p={2}>
              <CircularProgress />
            </Box>
          ) : (
            <form onSubmit={(e) => handleSubmit(e, formData)}>
              <Grid container spacing={2} sx={{ mt: 1 }}>
                {userVisible && (
                  <Grid item xs={12} sm={4}>
                    <DmTextfield
                      fullWidth
                      label="Sub Code"
                      name="subCode"
                      value={formData.subCode}
                      onChange={handleChange}
                      disabled
                    />
                  </Grid>
                )}

                {/* Repeat fields pattern */}
                {[
                  { label: 'Name', name: 'name', required: true },
                  { label: 'Display Name', name: 'displayName' },
                  { label: 'Legal Name', name: 'legalName' },
                  { label: 'Trade Name', name: 'tradeName' },
                  { label: 'GSTIN', name: 'gstin' },
                ].map(({ label, name, required }) => (
                  <Grid item xs={12} sm={4} key={name}>
                    <DmTextfield
                      fullWidth
                      size="small"
                      label={label}
                      name={name}
                      value={formData[name as keyof PartyFormData]}
                      onChange={handleChange}
                      required={required}
                      disabled
                    />
                  </Grid>
                ))}
              </Grid>
            </form>
          )}
        </DialogContent>
      </Dialog>

      <Snackbar
        open={snackbar.open}
        autoHideDuration={6000}
        onClose={handleCloseSnackbar}
      >
        <Alert severity={snackbar.severity} onClose={handleCloseSnackbar}>
          {snackbar.message}
        </Alert>
      </Snackbar>
    </>
  );
}

export default PartyTransInfoPopUp;
