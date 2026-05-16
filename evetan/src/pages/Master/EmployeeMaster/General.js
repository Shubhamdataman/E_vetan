import { Grid, Typography, Button, Box } from '@mui/material';
import { useFieldNavigation } from '../../../hooks/useFieldNavigation';
import {
  DmTextfield,
  DmAutocomplete,
  DmImageUpload,
  // useAuthContext,
  DmPagingHelp,
  useMasterAutocomplete,
  handleKeyDown,
  DmAutosizeTextarea,
  DmPagingAutocomplete,
} from '@dataman-erp/shared';
import { useAuthContext, validateNumber } from '@dataman-erp/shared-ts';
import { yesNoOptions, statusOptions } from './utils';
import { useEffect, useState } from 'react';
import {
  updateEmployeeData,
  updateEmployeeImage,
  clearValidationError,
  setFieldTouched,
} from '@dataman-erp/redux_states';
import { useDispatch, useSelector } from 'react-redux';
import { getCity, uploadImage } from '../../../services/employeeMasterApis/api';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import dayjs from 'dayjs';

// ─── Section Header Component ─────────────────────────────────────────────────
const SectionHeader = ({ label, color = '#4F46E5', icon }) => (
  <Grid item xs={12}>
    <Box
      sx={{
        display: 'flex',
        alignItems: 'center',
        gap: 1,
        mt: 0.5,
        mb: 0.25,
      }}
    >
      <Box
        sx={{
          width: 3,
          height: 18,
          borderRadius: 4,
          background: `linear-gradient(180deg, ${color}, ${color}88)`,
          flexShrink: 0,
        }}
      />
      <Typography
        variant="caption"
        sx={{
          fontFamily: "'Poppins', sans-serif",
          fontWeight: 700,
          fontSize: '0.68rem',
          color,
          textTransform: 'uppercase',
          letterSpacing: '0.08em',
        }}
      >
        {label}
      </Typography>
      <Box
        sx={{
          flex: 1,
          height: '1px',
          background: `linear-gradient(90deg, ${color}44, transparent)`,
        }}
      />
    </Box>
  </Grid>
);

// ─── Compact field sizing ─────────────────────────────────────────────────────
export const FIELD_SX = {
  // ── Label: always dark, slightly smaller when shrunk ─────────────────────
  '& .MuiInputLabel-root': {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '0.74rem',
    fontWeight: 500,
    color: '#b2b5bd', // near-black default label
    '&.Mui-focused': { color: '#4F46E5' }, // indigo when active
    '&.Mui-error': { color: '#DC2626' }, // red on error
    '&.Mui-disabled': {
      color: '#94A3B8 !important', // muted slate when disabled
    },
  },

  // ── Input base (shared for both states) ──────────────────────────────────
  '& .MuiInputBase-root': {
    fontFamily: "'Poppins', sans-serif",
    fontSize: '0.76rem',
    fontWeight: 400,
    borderRadius: '8px',
    transition: 'box-shadow 0.2s, background 0.2s',
    color: '#b2b5bd', // near-black text when enabled

    // ENABLED state — crisp white with indigo focus glow
    '&:not(.Mui-disabled)': {
      backgroundColor: '#FFFFFF',
      '& input': { WebkitTextFillColor: '#0F172A' }, // force dark value text (MUI/Chrome override)
      '& textarea': { WebkitTextFillColor: '#0F172A' }, // same for multiline fields
    },
    '&.Mui-focused:not(.Mui-disabled)': {
      boxShadow: '0 0 0 3px rgba(79,70,229,0.13)',
    },

    // DISABLED state — obvious muted tint, italic text
    '&.Mui-disabled': {
      backgroundColor: '#F1F5F9', // cool slate-100 background
      color: '#94A3B8 !important', // muted text
      fontStyle: 'italic',
      cursor: 'not-allowed',
      '& input': { WebkitTextFillColor: '#94A3B8' }, // override Chrome autofill override
    },
  },

  // ── Outlined border logic ─────────────────────────────────────────────────
  '& .MuiOutlinedInput-root': {
    // Enabled — subtle indigo tint border
    '& fieldset': {
      borderColor: 'rgba(79,70,229,0.22)',
      transition: 'border-color 0.2s',
    },
    '&:hover:not(.Mui-disabled) fieldset': {
      borderColor: '#4F46E5',
    },
    '&.Mui-focused fieldset': {
      borderColor: '#4F46E5',
      borderWidth: '1.5px',
    },
    '&.Mui-error fieldset': {
      borderColor: '#DC2626',
    },

    // Disabled — dashed border, slate tone
    '&.Mui-disabled fieldset': {
      borderColor: '#CBD5E1 !important', // slate-300
      borderStyle: 'dashed',
    },
  },

  // ── Autocomplete chip/icon inside disabled ────────────────────────────────
  '& .MuiAutocomplete-endAdornment .MuiSvgIcon-root': {
    transition: 'color 0.2s',
  },
  '& .Mui-disabled .MuiAutocomplete-endAdornment .MuiSvgIcon-root': {
    color: '#CBD5E1',
  },
};

const SPACING = 2; // compact row spacing

export const dpSlot = (extra = {}) => ({
  textField: {
    size: 'small',
    fullWidth: true,
    variant: 'outlined',
    sx: FIELD_SX,
    ...extra,
  },
});

function General({ isDisabled, cities }) {
  const { token } = useAuthContext();
  const config = {
    headers: {
      Authorization: token,
    },
  };
  const dispatch = useDispatch();
  const employeeData = useSelector((state) => state.employeeMaster);
  const districtHook = useMasterAutocomplete(
    getCity,
    'cityname',
    config,
    isDisabled
  );
  const masterData = employeeData?.masterData;
  const validationErrors = useSelector(
    (state) => state.employeeMaster.validation.errors
  );
  const touchedFields = useSelector(
    (state) => state.employeeMaster.validation.touched
  );
  const [formData, setFormData] = useState(employeeData);
  const isTempAddressFilled = !!formData.tempAddress?.trim();
  const ruleCodeData =
    masterData?.ruleCode.length !== 0
      ? masterData?.ruleCode.find((i, v) => i.fileType === 'Snapshot')
      : {};
  const { ruleCode, description, fileType, filters, size } = ruleCodeData;

  // Image validation constants
  const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png'];
  const MAX_IMAGE_SIZE = size; // 1MB in bytes
  const totalFields = 50;
  const { registerTextField, registerAutocomplete } =
    useFieldNavigation(totalFields);
  useEffect(() => {
    setFormData(employeeData);
  }, [employeeData]);

  const handleImageChange = async (file, previewUrl) => {
    if (!file) {
      // Update Redux with serializable data
      dispatch(
        updateEmployeeImage({
          fileName: '',
          fileSize: 0,
          fileType: '',
          previewUrl: '',
          lastModified: 0,
          originalFile: null, // Store minimal file info
        })
      );

      dispatch(
        updateEmployeeData({
          attachmentDTO: {},
        })
      );
      return;
    }

    // Extract serializable data from the File object
    const imageData = {
      fileName: file.name,
      fileSize: file.size,
      fileType: file.type,
      previewUrl: previewUrl,
      lastModified: file.lastModified,
      originalFile: {
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified,
      },
    };

    // Update image in Redux with serializable data
    dispatch(updateEmployeeImage(imageData));

    try {
      const imageDataRes = await uploadImage(file, config);
      const { fileName: uploadedFileName, filePath, folderName } = imageDataRes;

      const attachmentDTO = {
        fileLink: filePath,
        fileName: uploadedFileName,
        ruleCode: ruleCode,
        isNew: '1',
        isDelete: employeeData?.isImagePresent ? '1' : '0',
        fileType: fileType,
        sNo: '',
      };

      // Update attachmentDTO in Redux store
      dispatch(
        updateEmployeeData({
          attachmentDTO: attachmentDTO,
        })
      );
    } catch (error) {
      console.error('Error uploading image:', error);
      // Optionally show an error message to the user
    }
  };

  const validateImage = (file) => {
    // Check file type
    if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
      return `Invalid file type. Allowed types: ${ALLOWED_IMAGE_TYPES.map(
        (type) => type.split('/')[1]
      ).join(', ')}`;
    }

    // Check file size
    if (file.size > MAX_IMAGE_SIZE) {
      return `File size too large. Maximum size is ${
        MAX_IMAGE_SIZE / (1024 * 1024)
      }MB`;
    }

    return null;
  };

  const handleInputChange = (field, value) => {
    if (!touchedFields[field]) {
      dispatch(setFieldTouched({ field }));
    }
    setFormData((prev) => ({
      ...prev,
      [field]: value,
    }));
    dispatch(updateEmployeeData({ [field]: value }));
    // Clear error if field is now valid
    if (validationErrors[field] && value) {
      dispatch(clearValidationError({ field }));
    }
  };

  const trimExtraSpaces = (str) => {
    return str.trim().replace(/\s+/g, ' ');
  };

  const handleAutocompleteChange = (field, value) => {
    if (!touchedFields[field]) {
      dispatch(setFieldTouched({ field }));
    }
    const updatedFormData = {
      ...formData,
      [field]: value,
    };
    setFormData(updatedFormData);
    dispatch(updateEmployeeData({ [field]: value }));
    // Clear error if field is now valid
    if (validationErrors[field] && value) {
      dispatch(clearValidationError({ field }));
    }
  };

  // Copy permanent address to temporary address
  const copyPermanentToTemporaryAddress = () => {
    const updatedFormData = {
      ...formData,
      tempAddress: formData.address || '',
      tempAddress2: formData.address2 || '',
      tempCity: formData.city || null,
      tempCountry: formData.country || null,
      tempPincode: formData.pinCode || '',
    };

    setFormData(updatedFormData);

    // Dispatch each field individually
    dispatch(updateEmployeeData({ tempAddress: formData.address || '' }));
    dispatch(updateEmployeeData({ tempAddress2: formData.address2 || '' }));
    dispatch(updateEmployeeData({ tempCity: formData.city || null }));
    dispatch(updateEmployeeData({ tempCountry: formData.country || null }));
    dispatch(updateEmployeeData({ tempPincode: formData.pinCode || '' }));
  };

  // Handle date field changes
  const handleDateChange = (field, value) => {
    const formattedDate = value ? dayjs(value).format('YYYY-MM-DD') : '';
    handleInputChange(field, formattedDate);
  };

  const handleBlur = (field) => {
    if (!touchedFields[field]) {
      dispatch(setFieldTouched({ field }));
    }
  };

  const getFieldError = (field) => {
    return validationErrors[field] ? validationErrors[field] : '';
  };

  // Add this function to your General component
  const handleDownloadCurrentImage = () => {
    const imageUrl =
      formData?.employeeImage?.previewUrl ||
      employeeData?.employeeImage?.previewUrl;
    const fileName =
      formData?.attachmentDTO?.fileName ||
      `employee-photo-${
        formData?.manualCode || formData?.name || 'employee'
      }.jpg`;

    if (!imageUrl) return;

    // Create a temporary anchor element
    const link = document.createElement('a');
    link.href = imageUrl;
    link.download = fileName;

    // Append to body, click, and remove
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const checkIsManualDisable = () => {
    if (
      isDisabled ||
      formData?.subcode === '' ||
      formData?.subcode === undefined
    ) {
      return true;
    } else {
      return false;
    }
  };

  const fetchCities = async (data) => {
    console.log('fetchCities', data);
    const { search, page, pageSize } = data;

    const payload = {
      filters: [
        {
          field: 'cityname',
          operator: 'beginsWith',
          value: search,
          dataType: 'string',
        },
      ],
      sort: [
        {
          field: 'cityname',
          order: 'asc',
        },
      ],
      page: page,
      size: pageSize,
    };
    try {
      const cityRes = await getCity(payload, config);
      return cityRes;
    } catch (error) {
      console.error('Error in fetching city', error);
    }
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs} adapterLocale="en">
      <style>{`@import url('https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap');`}</style>
      <Box sx={{ fontFamily: "'Poppins', sans-serif" }}>
        <Grid container spacing={SPACING} alignItems="flex-start">
          <Grid item xs={12} md={10}>
            <Grid container spacing={SPACING}>
              <Grid item xs={12} sm={6} md={2}>
                <DmAutocomplete
                  options={masterData?.initials}
                  size="small"
                  getOptionLabel={(option) => option.name}
                  value={formData?.salutation}
                  onChange={(event, newValue) => {
                    const value = newValue || { name: '', code: '' };
                    handleAutocompleteChange('salutation', value);
                  }}
                  fullWidth
                  disabled={isDisabled}
                  renderInput={(params) => (
                    <DmTextfield
                      {...params}
                      // {...registerTextField(0)}
                      size="small"
                      label="Title"
                      variant="outlined"
                      sx={FIELD_SX}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={10}>
                <DmTextfield
                  // {...registerTextField(1)}
                  fullWidth
                  size="small"
                  label="Name"
                  value={formData.name}
                  disabled={isDisabled}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                  variant="outlined"
                  required
                  onBlur={(e) => {
                    const trimmedValue = trimExtraSpaces(e.target.value);
                    if (e.target.value !== trimmedValue) {
                      handleInputChange('name', trimmedValue);
                    }
                    if (!formData.displayName) {
                      handleInputChange('displayName', trimmedValue);
                    }
                    handleBlur('name');
                  }}
                  inputProps={{ maxLength: 100 }}
                  error={!!getFieldError('name')}
                  sx={FIELD_SX}
                  // helperText={getFieldError('name')}
                />
              </Grid>

              <Grid item xs={12} sm={6} md={12}>
                <DmTextfield
                  // {...registerTextField(2)}
                  fullWidth
                  size="small"
                  label="Display Name"
                  value={formData.displayName}
                  disabled={isDisabled}
                  onChange={(e) => {
                    handleInputChange('displayName', e.target.value);
                  }}
                  onBlur={(e) => {
                    handleBlur('displayName');
                  }}
                  variant="outlined"
                  required
                  inputProps={{ maxLength: 100 }}
                  error={!!getFieldError('displayName')}
                  sx={FIELD_SX}
                />
              </Grid>
              {/* */}
              <Grid item xs={12} sm={6} md={1.5}>
                <DmTextfield
                  // {...registerTextField(5)}
                  fullWidth
                  size="small"
                  label="Manual Code"
                  value={formData.manualCode}
                  disabled={checkIsManualDisable()}
                  onChange={(e) =>
                    handleInputChange('manualCode', e.target.value)
                  }
                  variant="outlined"
                  inputProps={{ maxLength: 25 }}
                  error={!!getFieldError('manualCode')}
                  sx={FIELD_SX}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={1.5}>
                <DmTextfield
                  // {...registerTextField(3)}
                  fullWidth
                  size="small"
                  label="Login ID"
                  value={formData.loginUserName}
                  error={!!getFieldError('loginUserName')}
                  disabled={true}
                  // onChange={(e) => handleInputChange('loginUserName', e.target.value)}
                  variant="outlined"
                  sx={FIELD_SX}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <DmTextfield
                  // {...registerTextField(33)}
                  fullWidth
                  size="small"
                  label="Biometric Code"
                  value={formData.biometricCode}
                  disabled={isDisabled}
                  onChange={(e) =>
                    handleInputChange('biometricCode', e.target.value)
                  }
                  variant="outlined"
                  inputProps={{ maxLength: 20 }}
                  error={!!getFieldError('biometricCode')}
                  sx={FIELD_SX}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <DmAutocomplete
                  options={masterData?.gender}
                  size="small"
                  getOptionLabel={(option) => option.name}
                  value={formData?.gender}
                  onChange={(event, newValue) => {
                    const value = newValue || { name: '', code: '' };
                    handleAutocompleteChange('gender', value);
                  }}
                  onBlur={(e) => {
                    handleBlur('gender');
                  }}
                  fullWidth
                  disabled={isDisabled}
                  renderInput={(params) => (
                    <DmTextfield
                      {...params}
                      // {...registerTextField(4)}
                      size="small"
                      label="Gender"
                      variant="outlined"
                      required
                      error={!!getFieldError('gender')}
                      sx={FIELD_SX}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={2}>
                <DmAutocomplete
                  options={masterData?.maritalStatus}
                  size="small"
                  getOptionLabel={(option) => option.name}
                  value={formData?.maritalStatus}
                  onChange={(event, newValue) => {
                    const value = newValue || { name: '', code: '' };
                    handleAutocompleteChange('maritalStatus', value);
                  }}
                  fullWidth
                  disabled={isDisabled}
                  renderInput={(params) => (
                    <DmTextfield
                      {...params}
                      // {...registerTextField(6)}
                      size="small"
                      label="Marital Status"
                      variant="outlined"
                      sx={FIELD_SX}
                    />
                  )}
                />
              </Grid>
              <Grid item xs={12} sm={6} md={3}>
                <DmTextfield
                  // {...registerTextField(7)}
                  fullWidth
                  size="small"
                  label="Spouse"
                  value={formData.spouse}
                  disabled={isDisabled}
                  onChange={(e) => handleInputChange('spouse', e.target.value)}
                  variant="outlined"
                  inputProps={{ maxLength: 50 }}
                  sx={FIELD_SX}
                />
              </Grid>
            </Grid>
          </Grid>
          <Grid item xs={12} sm={6} md={2}>
            <Box
              sx={{
                border: '1.5px dashed rgba(79,70,229,0.3)',
                borderRadius: '12px',
                // p: 0.75,
                background:
                  'linear-gradient(135deg,rgba(79,70,229,0.03),rgba(124,58,237,0.03))',
              }}
            >
              <DmImageUpload
                onImageChange={handleImageChange}
                currentImage={
                  formData?.employeeImage?.previewUrl ||
                  employeeData?.employeeImage?.previewUrl
                }
                disabled={isDisabled}
                label="Employee Photo"
                maxSize={size}
                fileName={`employee-photo-${
                  formData?.manualCode || formData?.name || ''
                }`}
              />
            </Box>
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <DmAutocomplete
              options={masterData?.religion}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData?.religion}
              onChange={(event, newValue) => {
                const value = newValue || { name: '', code: '' };
                handleAutocompleteChange('religion', value);
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // {...registerTextField(8)}
                  size="small"
                  label="Religion"
                  variant="outlined"
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <DmAutocomplete
              options={masterData?.employeeType}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData?.employeeType}
              onChange={(event, newValue) => {
                const value = newValue || { name: '', code: '' };
                handleAutocompleteChange('employeeType', value);
              }}
              onBlur={(e) => {
                handleBlur('employeeType');
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // {...registerTextField(9)}
                  size="small"
                  label="Employee Type"
                  variant="outlined"
                  required
                  error={!!getFieldError('employeeType')}
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <DmAutocomplete
              options={masterData?.jobType}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData?.jobType}
              onChange={(event, newValue) => {
                const value = newValue || { name: '', code: '' };
                handleAutocompleteChange('jobType', value);
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // {...registerTextField(10)}
                  size="small"
                  label="Job Type"
                  variant="outlined"
                  required
                  error={!!getFieldError('jobType')}
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={2}>
            <DmAutocomplete
              options={masterData?.shift}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData?.shift}
              onChange={(event, newValue) => {
                const value = newValue || { name: '', code: '' };
                handleAutocompleteChange('shift', value);
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // {...registerTextField(11)}
                  size="small"
                  label="Shift"
                  variant="outlined"
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          {/* Third Row */}
          <Grid item xs={12} sm={6} md={4}>
            <DmAutocomplete
              options={masterData?.designation}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData?.designation}
              onChange={(event, newValue) => {
                const value = newValue || { name: '', code: '' };
                handleAutocompleteChange('designation', value);
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // {...registerTextField(12)}
                  size="small"
                  label="Designation"
                  variant="outlined"
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={6}>
            <DmAutocomplete
              options={masterData?.department}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData?.department}
              onChange={(event, newValue) => {
                const value = newValue || { name: '', code: '' };
                handleAutocompleteChange('department', value);
              }}
              onBlur={(e) => {
                handleBlur('department');
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // {...registerTextField(13)}
                  size="small"
                  label="Department"
                  variant="outlined"
                  required
                  error={!!getFieldError('department')}
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={6}>
            <DmTextfield
              // {...registerTextField(14)}
              fullWidth
              size="small"
              label="Father's Name"
              value={formData.fatherName}
              disabled={isDisabled}
              onChange={(e) => handleInputChange('fatherName', e.target.value)}
              variant="outlined"
              inputProps={{ maxLength: 50 }}
              sx={FIELD_SX}
            />
          </Grid>

          {/* Permanent Address Section */}
          <SectionHeader label="Permanent Address" color="#4F46E5" />

          <Grid item xs={12} sm={6}>
            <DmTextfield
              // {...registerTextField(15)}
              fullWidth
              size="small"
              label="Address 1"
              value={formData.address}
              disabled={isDisabled}
              onChange={(e) => {
                handleInputChange('address', e.target.value);
                handleBlur('address');
              }}
              onBlur={(e) => {
                handleBlur('address');
              }}
              variant="outlined"
              multiline
              rows={2}
              inputProps={{ maxLength: 100 }}
              required
              error={!!getFieldError('address')}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <DmTextfield
              // {...registerTextField(16)}
              fullWidth
              size="small"
              label="Address 2"
              value={formData.address2}
              disabled={isDisabled}
              onChange={(e) => handleInputChange('address2', e.target.value)}
              variant="outlined"
              multiline
              rows={2}
              inputProps={{ maxLength: 100 }}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            {/* <DmPagingHelp
              hook={districtHook}
              value={formData.city}
              onChange={(event, newValue) => {
                const value = newValue || { cityname: '', citycode: '' };
                const countryValue = {
                  name: newValue?.countryname || '',
                  code: newValue?.countrycode || '',
                };
                handleAutocompleteChange('city', value);
                handleAutocompleteChange('country', countryValue);
              }}
              onBlur={(e) => {
                handleBlur('city');
                handleBlur('country');
              }}
              labelField="cityname"
              placeholder="Search City"
              label="City"
              disabled={isDisabled}
              // {...registerTextField(16)}
              required
              error={!!getFieldError('city')}
              sx={FIELD_SX}
            /> */}
            <DmPagingAutocomplete
              fetchOptions={fetchCities}
              label="City"
              placeholder="Search City"
              value={formData.city}
              onChange={(_, newValue) => {
                console.log('onChange', newValue);
                const value = newValue || { cityname: '', citycode: '' };
                const countryValue = {
                  name: newValue?.countryname || '',
                  code: newValue?.countrycode || '',
                };
                handleAutocompleteChange('city', value);
                handleAutocompleteChange('country', countryValue);
              }}
              getOptionLabel={(opt) => opt?.cityname}
              isOptionEqualToValue={(a, b) => a?.citycode === b?.citycode}
              pageSize={10}
              textFieldSx={FIELD_SX}
              disabled={isDisabled}
              id="citycode"
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <DmAutocomplete
              options={masterData?.country}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData?.country}
              // onChange={(event, newValue) => {
              //   const value = newValue || { name: '', code: '' };
              //   handleAutocompleteChange('country', value);
              // }}
              fullWidth
              disabled={true}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  size="small"
                  label="Country"
                  variant="outlined"
                  required
                  error={!!getFieldError('country')}
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <DmTextfield
              // {...registerTextField(18)}
              fullWidth
              size="small"
              label="PIN Code"
              value={formData.pinCode}
              disabled={isDisabled}
              onChange={(e) => {
                handleInputChange('pinCode', e.target.value);
              }}
              onBlur={(e) => {
                handleBlur('pinCode');
              }}
              variant="outlined"
              required
              inputProps={{ maxLength: 6 }}
              error={!!getFieldError('pinCode')}
              sx={FIELD_SX}
            />
          </Grid>

          {/* Temporary Address Section */}
          <Grid item xs={12}>
            <Box
              display="flex"
              justifyContent="space-between"
              alignItems="center"
              sx={{ mt: 0.25 }}
            >
              <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                <Box
                  sx={{
                    width: 3,
                    height: 18,
                    borderRadius: 4,
                    background: 'linear-gradient(180deg,#0891B2,#06B6D488)',
                    flexShrink: 0,
                  }}
                />
                <Typography
                  variant="caption"
                  sx={{
                    fontFamily: "'Poppins',sans-serif",
                    fontWeight: 700,
                    fontSize: '0.68rem',
                    color: '#0891B2',
                    textTransform: 'uppercase',
                    letterSpacing: '0.08em',
                  }}
                >
                  Temporary Address
                </Typography>
                <Box
                  sx={{
                    width: 60,
                    height: '1px',
                    background: 'linear-gradient(90deg,#0891B244,transparent)',
                  }}
                />
              </Box>
              <Button
                variant="outlined"
                size="small"
                onClick={copyPermanentToTemporaryAddress}
                disabled={isDisabled}
                sx={{
                  fontFamily: "'Poppins',sans-serif",
                  fontSize: '0.65rem',
                  fontWeight: 600,
                  borderRadius: '20px',
                  borderColor: '#0891B2',
                  color: '#0891B2',
                  px: 1.5,
                  py: 0.25,
                  textTransform: 'none',
                  '&:hover': {
                    background: 'rgba(8,145,178,0.08)',
                    borderColor: '#0891B2',
                  },
                }}
              >
                Same as permanent address
              </Button>
            </Box>
          </Grid>

          <Grid item xs={12} sm={6}>
            <DmTextfield
              // {...registerTextField(19)}
              fullWidth
              size="small"
              label="Address 1"
              value={formData.tempAddress}
              disabled={isDisabled}
              onChange={(e) => {
                handleInputChange('tempAddress', e.target.value);
              }}
              onBlur={(e) => {
                handleBlur('tempAddress');
              }}
              variant="outlined"
              multiline
              rows={2}
              inputProps={{ maxLength: 100 }}
              // required
              // error={!!getFieldError('tempAddress')}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6}>
            <DmTextfield
              // {...registerTextField(19)}
              fullWidth
              size="small"
              label="Address 2"
              value={formData.tempAddress2}
              disabled={isDisabled}
              onChange={(e) =>
                handleInputChange('tempAddress2', e.target.value)
              }
              variant="outlined"
              multiline
              rows={2}
              inputProps={{ maxLength: 100 }}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <DmPagingHelp
              hook={districtHook}
              value={formData.tempCity}
              onChange={(event, newValue) => {
                const value = newValue || { cityname: '', citycode: '' };
                const countryValue = {
                  name: newValue?.countryname || '',
                  code: newValue?.countrycode || '',
                };
                handleAutocompleteChange('tempCity', value);
                handleAutocompleteChange('tempCountry', countryValue);
              }}
              onBlur={(e) => {
                handleBlur('tempCity');
                handleBlur('tempCountry');
              }}
              labelField="cityname"
              label="City"
              disabled={isDisabled}
              // {...registerTextField(20)}
              // required
              // error={!!getFieldError('tempCity')}
              required={isTempAddressFilled}
              error={isTempAddressFilled && !!getFieldError('tempCity')}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <DmAutocomplete
              options={masterData?.country}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData?.tempCountry}
              // onChange={(event, newValue) => {
              //   const value = newValue || { name: '', code: '' };
              //   handleAutocompleteChange('tempCountry', value);
              // }}
              fullWidth
              disabled={true}
              onBlur={(e) => {
                handleBlur('tempCountry');
              }}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // {...registerTextField(21)}
                  size="small"
                  label="Country"
                  variant="outlined"
                  // required
                  // error={!!getFieldError('tempCountry')}
                  required={isTempAddressFilled}
                  error={isTempAddressFilled && !!getFieldError('tempCountry')}
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={4}>
            <DmTextfield
              // {...registerTextField(22)}
              fullWidth
              size="small"
              label="PIN Code"
              value={formData.tempPincode}
              disabled={isDisabled}
              onChange={(e) => handleInputChange('tempPincode', e.target.value)}
              onBlur={(e) => {
                handleBlur('tempPincode');
              }}
              variant="outlined"
              // required
              // error={!!getFieldError('tempPincode')}
              required={isTempAddressFilled}
              error={isTempAddressFilled && !!getFieldError('tempPincode')}
              inputProps={{ maxLength: 6 }}
              sx={FIELD_SX}
            />
          </Grid>

          {/* Contact Details */}
          <SectionHeader label="Contact Details" color="#059669" />

          <Grid item xs={12} sm={6} md={3}>
            <DmTextfield
              // {...registerTextField(24)}
              fullWidth
              size="small"
              label="Mobile No."
              value={formData.mobileNo}
              disabled={isDisabled}
              onChange={(e) => {
                handleInputChange('mobileNo', e.target.value);
              }}
              onBlur={(e) => {
                handleBlur('mobileNo');
              }}
              onKeyDown={(e) => handleKeyDown(e, 10)}
              variant="outlined"
              required
              error={!!getFieldError('mobileNo')}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DmTextfield
              // {...registerTextField(23)}
              fullWidth
              size="small"
              label="Phone No."
              value={formData.phoneNo}
              disabled={isDisabled}
              onChange={(e) => handleInputChange('phoneNo', e.target.value)}
              onKeyDown={(e) => handleKeyDown(e, 10)}
              variant="outlined"
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={6}>
            <DmTextfield
              // {...registerTextField(25)}
              fullWidth
              size="small"
              label="Email"
              value={formData.email} // Note: Fixed typo from 'email' to 'email'
              disabled={isDisabled}
              onChange={(e) => handleInputChange('email', e.target.value)}
              variant="outlined"
              inputProps={{ maxLength: 250 }}
              error={!!getFieldError('email')}
              sx={FIELD_SX}
            />
          </Grid>

          <SectionHeader label="Basic Details" color="#D97706" />

          {/* Date fields converted to DatePicker */}
          <Grid item xs={12} sm={6} md={3}>
            <DatePicker
              label="Date of Birth"
              value={formData.dateOfBirth ? dayjs(formData.dateOfBirth) : null}
              onChange={(newValue) => handleDateChange('dateOfBirth', newValue)}
              disabled={isDisabled}
              format="DD-MMM-YYYY"
              slotProps={dpSlot()}
              shouldDisableDate={(date) => {
                return (
                  date.isSame(dayjs(), 'day') || date.isAfter(dayjs(), 'day')
                );
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DatePicker
              label="Anniversary Date"
              value={
                formData.anniversaryDt ? dayjs(formData.anniversaryDt) : null
              }
              onChange={(newValue) =>
                handleDateChange('anniversaryDt', newValue)
              }
              disabled={isDisabled}
              format="DD-MMM-YYYY"
              slotProps={dpSlot()}
              shouldDisableDate={(date) => {
                return (
                  date.isSame(dayjs(), 'day') || date.isAfter(dayjs(), 'day')
                );
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DatePicker
              label="Joining Date"
              value={formData.joiningDt ? dayjs(formData.joiningDt) : null}
              onChange={(newValue) => {
                handleDateChange('joiningDt', newValue);
              }}
              onBlur={(e) => {
                handleBlur('joiningDt');
              }}
              disabled={isDisabled}
              format="DD-MMM-YYYY"
              slotProps={dpSlot({
                required: true,
                error: !!getFieldError('joiningDt'),
              })}
              shouldDisableDate={(date) => {
                return (
                  date.isSame(dayjs(), 'day') || date.isAfter(dayjs(), 'day')
                );
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DmAutocomplete
              options={masterData?.bloodGroup}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData?.bloodGroup}
              onChange={(event, newValue) => {
                const value = newValue || { name: '', code: '' };
                handleAutocompleteChange('bloodGroup', value);
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // {...registerTextField(30)}
                  size="small"
                  label="Blood Group"
                  variant="outlined"
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DmTextfield
              // {...registerTextField(31)}
              fullWidth
              size="small"
              label="PAN"
              value={formData.pan}
              disabled={isDisabled}
              onChange={(e) => handleInputChange('pan', e.target.value)}
              variant="outlined"
              inputProps={{ maxLength: 10 }}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DmTextfield
              // {...registerTextField(32)}
              fullWidth
              size="small"
              label="AADHAAR No."
              value={formData.aadhaarNo}
              disabled={isDisabled}
              onChange={(e) => handleInputChange('aadhaarNo', e.target.value)}
              variant="outlined"
              inputProps={{ maxLength: 12 }}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DmTextfield
              // {...registerTextField(35)}
              fullWidth
              size="small"
              label="PF A/c No."
              value={formData.pfAcNo}
              disabled={isDisabled}
              onChange={(e) => handleInputChange('pfAcNo', e.target.value)}
              variant="outlined"
              inputProps={{ maxLength: 22 }}
              sx={FIELD_SX}
            />
          </Grid>

          <SectionHeader label="License & Passport" color="#7C3AED" />
          <Grid item xs={12} sm={6} md={3}>
            <DmTextfield
              // {...registerTextField(36)}
              fullWidth
              size="small"
              label="License No."
              value={formData.licenseNo}
              disabled={isDisabled}
              onChange={(e) => handleInputChange('licenseNo', e.target.value)}
              variant="outlined"
              inputProps={{ maxLength: 25 }}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DatePicker
              label="License Expiry"
              value={
                formData.licenseExpiryDt
                  ? dayjs(formData.licenseExpiryDt)
                  : null
              }
              onChange={(newValue) =>
                handleDateChange('licenseExpiryDt', newValue)
              }
              disabled={isDisabled}
              format="DD-MMM-YYYY"
              slotProps={dpSlot()}
              shouldDisableDate={(date) => {
                return date.isBefore(dayjs(), 'day');
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DmTextfield
              // {...registerTextField(38)}
              fullWidth
              size="small"
              label="Passport No."
              value={formData.passportNo}
              disabled={isDisabled}
              onChange={(e) => handleInputChange('passportNo', e.target.value)}
              variant="outlined"
              inputProps={{ maxLength: 20 }}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DatePicker
              label="Passport Issue Date"
              value={
                formData.passportIssueDt
                  ? dayjs(formData.passportIssueDt)
                  : null
              }
              onChange={(newValue) =>
                handleDateChange('passportIssueDt', newValue)
              }
              disabled={isDisabled}
              format="DD-MMM-YYYY"
              slotProps={dpSlot()}
              shouldDisableDate={(date) => {
                return date.isAfter(dayjs(), 'day');
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DatePicker
              label="Passport Expiry Date"
              value={
                formData.passportExpiryDt
                  ? dayjs(formData.passportExpiryDt)
                  : null
              }
              onChange={(newValue) =>
                handleDateChange('passportExpiryDt', newValue)
              }
              disabled={isDisabled}
              format="DD-MMM-YYYY"
              slotProps={dpSlot()}
              shouldDisableDate={(date) => {
                return date.isBefore(dayjs(), 'day');
              }}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DmTextfield
              // {...registerTextField(41)}
              fullWidth
              size="small"
              label="Passport Issue Place"
              value={formData.passportIssuePlace}
              disabled={isDisabled}
              onChange={(e) =>
                handleInputChange('passportIssuePlace', e.target.value)
              }
              variant="outlined"
              inputProps={{ maxLength: 20 }}
              sx={FIELD_SX}
            />
          </Grid>

          {/* Additional Details */}
          <SectionHeader label="Additional Details" color="#DC2626" />
          <Grid item xs={12} sm={6} md={3}>
            <DmTextfield
              // {...registerTextField(42)}
              fullWidth
              size="small"
              label="Qualification"
              value={formData.qualification}
              disabled={isDisabled}
              onChange={(e) =>
                handleInputChange('qualification', e.target.value)
              }
              variant="outlined"
              inputProps={{ maxLength: 50 }}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DmAutocomplete
              options={yesNoOptions}
              size="small"
              getOptionLabel={(option) => option.name}
              value={
                yesNoOptions.find(
                  (option) => option.code === formData.isOutTimeRequired
                ) || null
              }
              onChange={(event, newValue) => {
                const value = newValue ? newValue?.code : '';
                handleInputChange('isOutTimeRequired', value);
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // {...registerTextField(44)}
                  size="small"
                  label="Out Time Required"
                  variant="outlined"
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DmAutocomplete
              options={yesNoOptions}
              size="small"
              getOptionLabel={(option) => option.name}
              value={
                yesNoOptions.find(
                  (option) => option.code === formData.isDailyWages
                ) || null
              }
              onChange={(event, newValue) => {
                const value = newValue ? newValue?.code : '';
                handleInputChange('isDailyWages', value);
              }}
              onBlur={(e) => {
                handleBlur('isDailyWages');
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // {...registerTextField(47)}
                  size="small"
                  label="Daily Wages"
                  variant="outlined"
                  required
                  error={!!getFieldError('isDailyWages')}
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>

          {formData?.isDailyWages === '1' ? (
            <Grid item xs={12} sm={6} md={3}>
              <DmTextfield
                // {...registerTextField(48)}
                fullWidth
                size="small"
                label="Per Day Wages"
                value={formData.perDaySalary}
                disabled={isDisabled}
                onChange={(e) => {
                  const newValue = e.target.value;
                  if (newValue === '') {
                    handleInputChange('perDaySalary', e.target.value);
                    return;
                  }
                  if (validateNumber(newValue, 9, 2)) {
                    handleInputChange('perDaySalary', e.target.value);
                  }
                }}
                onBlur={(e) => {
                  handleBlur('perDaySalary');
                }}
                variant="outlined"
                required
                error={!!getFieldError('perDaySalary')}
                sx={FIELD_SX}
              />
            </Grid>
          ) : (
            ''
          )}

          <Grid item xs={12} sm={6} md={6}>
            <DmAutosizeTextarea
              // {...registerTextField(45)}
              fullWidth
              size="small"
              label="Remark"
              value={formData.remark}
              disabled={isDisabled}
              onChange={(e) => handleInputChange('remark', e.target.value)}
              variant="outlined"
              inputProps={{ maxLength: 250 }}
              minRows={1}
              maxRows={3}
              autoExpand={true}
              sx={FIELD_SX}
            />
          </Grid>

          <Grid item xs={12} sm={6} md={3}>
            <DatePicker
              label="Resignation Date"
              value={
                formData.resignationDt ? dayjs(formData.resignationDt) : null
              }
              onChange={(newValue) =>
                handleDateChange('resignationDt', newValue)
              }
              disabled={isDisabled}
              format="DD-MMM-YYYY"
              slotProps={dpSlot()}
              shouldDisableDate={(date) => {
                return date.isAfter(dayjs(), 'day');
              }}
            />
          </Grid>
          <Grid item xs={12} sm={6} md={3}>
            <DmAutocomplete
              options={yesNoOptions}
              size="small"
              getOptionLabel={(option) => option.name}
              value={
                yesNoOptions.find(
                  (option) => option.code === formData.isActive
                ) || null
              }
              onChange={(event, newValue) => {
                const value = newValue ? newValue?.code : '';
                handleInputChange('isActive', value);
              }}
              onBlur={(e) => {
                handleBlur('isActive');
              }}
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  size="small"
                  label="Active"
                  variant="outlined"
                  required
                  error={!!getFieldError('isActive')}
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>
        </Grid>
      </Box>
    </LocalizationProvider>
  );
}

export default General;
