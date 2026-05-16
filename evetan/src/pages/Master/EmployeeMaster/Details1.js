// Details1Page.jsx
import { Container, Paper, Box, Grid } from '@mui/material';
import {
  DmTextfield,
  DmAutocomplete,
  validateNumber,
} from '@dataman-erp/shared';
import { useFieldNavigation } from '../../../hooks/useFieldNavigation';
import { useDispatch, useSelector } from 'react-redux'; // Added missing import
import { useEffect, useState } from 'react'; // Added useEffect
import { yesNoOptions } from './utils';
import { DatePicker, LocalizationProvider } from '@mui/x-date-pickers';
import { AdapterDayjs } from '@mui/x-date-pickers/AdapterDayjs';
import {
  updateDetails1Data,
  details1ClearValidationError,
  details1SetFieldTouched,
  updateSalaryStructure,
} from '@dataman-erp/redux_states';
import { paymentModes } from '../../../components/ENUMS';
import dayjs from 'dayjs';
import { dpSlot, FIELD_SX } from './General';

const Details1 = ({ isDisabled }) => {
  const dispatch = useDispatch();
  const employeeData = useSelector((state) => state.employeeMaster);
  const masterData = employeeData?.masterData;
  const details1Data = useSelector((state) => state.details1);
  const [formData, setFormData] = useState(details1Data);
  const totalFields = 15;
  const { registerTextField, registerAutocomplete } =
    useFieldNavigation(totalFields);
  const validationErrors = useSelector(
    (state) => state.details1?.validation?.errors || {}
  );
  const touchedFields = useSelector(
    (state) => state.details1.validation.touched
  );
  useEffect(() => {
    setFormData(details1Data);
  }, [details1Data]);

  const getFieldError = (field) => {
    return validationErrors[field] ? validationErrors[field] : '';
  };

  const handleInputChange = (field, value) => {
    if (!touchedFields[field]) {
      dispatch(details1SetFieldTouched({ field }));
    }
    setFormData((prev) => ({ ...prev, [field]: value }));
    dispatch(updateDetails1Data({ [field]: value }));
    if (validationErrors[field] && value) {
      dispatch(details1ClearValidationError({ field }));
    }
  };

  const handleAutocompleteChange = (field, value) => {
    if (!touchedFields[field]) {
      dispatch(details1SetFieldTouched({ field }));
    }
    const updatedFormData = {
      ...formData,
      [field]: value,
    };

    setFormData(updatedFormData);
    dispatch(updateDetails1Data({ [field]: value }));
    if (validationErrors[field] && value) {
      dispatch(details1ClearValidationError({ field }));
    }
  };

  // Handle date field changes
  const handleDateChange = (field, value) => {
    const formattedDate = value ? dayjs(value).format('YYYY-MM-DD') : '';
    handleInputChange(field, formattedDate);
  };

  return (
    <LocalizationProvider dateAdapter={AdapterDayjs}>
      <Grid container spacing={2}>
        {/* First Row */}
        <Grid item xs={12} sm={6} md={3}>
          <DmAutocomplete
            options={yesNoOptions}
            size="small"
            getOptionLabel={(option) => option.name}
            value={
              yesNoOptions.find(
                (option) => option.code === formData.isOtApplicable
              ) || null
            }
            onChange={(event, newValue) =>
              handleAutocompleteChange('isOtApplicable', newValue?.code)
            }
            fullWidth
            disabled={isDisabled}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(0)}
                size="small"
                label="OT Applicable"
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
                (option) => option.code === formData.isprofessionalTax
              ) || null
            }
            onChange={(event, newValue) =>
              handleAutocompleteChange('isprofessionalTax', newValue?.code)
            }
            fullWidth
            disabled={isDisabled}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(1)}
                size="small"
                label="Professional Tax"
                variant="outlined"
                required
                error={!!getFieldError('isprofessionalTax')}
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
                (option) => option.code === formData.isGratuity
              ) || null
            }
            onChange={(event, newValue) =>
              handleAutocompleteChange('isGratuity', newValue?.code)
            }
            fullWidth
            disabled={isDisabled}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(2)}
                size="small"
                label="Gratuity"
                variant="outlined"
                required
                error={!!getFieldError('isGratuity')}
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
                (option) => option.code === formData.isWeekRest
              ) || null
            }
            onChange={(event, newValue) =>
              handleAutocompleteChange('isWeekRest', newValue?.code)
            }
            fullWidth
            disabled={isDisabled}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(3)}
                size="small"
                label="Week Rest"
                variant="outlined"
                required
                error={!!getFieldError('isWeekRest')}
                sx={FIELD_SX}
              />
            )}
          />
        </Grid>
        {formData.isWeekRest === '1' && (
          <Grid item xs={12} sm={6} md={3}>
            <DmAutocomplete
              options={masterData?.weekDays}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData.offDay}
              onChange={(event, newValue) =>
                handleAutocompleteChange('offDay', newValue)
              }
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  {...registerTextField(4)}
                  size="small"
                  label="Off Day"
                  variant="outlined"
                  required
                  error={!!getFieldError('offDay')}
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>
        )}

        <Grid item xs={12} sm={6} md={3}>
          <DmAutocomplete
            options={yesNoOptions}
            size="small"
            getOptionLabel={(option) => option.name}
            value={
              yesNoOptions.find((option) => option.code === formData.isBonus) ||
              null
            }
            onChange={(event, newValue) =>
              handleAutocompleteChange('isBonus', newValue?.code)
            }
            fullWidth
            disabled={isDisabled}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(5)}
                size="small"
                label="Bonus"
                variant="outlined"
                required
                error={!!getFieldError('isBonus')}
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
                (option) => option.code === formData.isEsiApplicable
              ) || null
            }
            onChange={(event, newValue) =>
              handleAutocompleteChange('isEsiApplicable', newValue?.code)
            }
            fullWidth
            disabled={isDisabled}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(6)}
                size="small"
                label="ESI Applicable"
                variant="outlined"
                required
                error={!!getFieldError('isEsiApplicable')}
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
                (option) => option.code === formData.isPfApplicable
              ) || null
            }
            onChange={(event, newValue) => {
              handleAutocompleteChange('isPfApplicable', newValue?.code);
              if (newValue?.code === '1') {
                handleAutocompleteChange('isApplyPfLimit', newValue?.code);
                handleAutocompleteChange('isApplyPension', newValue?.code);
                handleAutocompleteChange('isFixPfBasic', '0');
              } else {
                handleAutocompleteChange('isApplyPfLimit', '0');
                handleAutocompleteChange('isApplyPension', '0');
                handleAutocompleteChange('isFixPfBasic', '0');
                dispatch(updateSalaryStructure({ pfBasic: '0.00' }));
              }
            }}
            fullWidth
            disabled={isDisabled}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(6)}
                size="small"
                label="PF Applicable"
                variant="outlined"
                required
                error={!!getFieldError('isPfApplicable')}
                sx={FIELD_SX}
              />
            )}
          />
        </Grid>
        {/* <Grid item xs={12} sm={6} md={3}>
          <DmTextfield
            {...registerTextField(7)}
            fullWidth
            size="small"
            label="PF Applicable Amount"
            value={formData.pfApplicableAmt || ''}
            disabled={isDisabled}
            onChange={(e) => {
              const newValue = e.target.value;
              if (newValue === '') {
                handleInputChange('pfApplicableAmt', e.target.value);
                return;
              }
              if (validateNumber(newValue, 9, 2)) {
                handleInputChange('pfApplicableAmt', e.target.value);
              }
            }}
            variant="outlined"
            sx={FIELD_SX}
          />
        </Grid> */}
        <Grid item xs={12} sm={6} md={3}>
          <DmAutocomplete
            options={yesNoOptions}
            size="small"
            getOptionLabel={(option) => option.name}
            value={
              yesNoOptions.find(
                (option) => option.code === formData.isApplyPfLimit
              ) || null
            }
            onChange={(event, newValue) =>
              handleAutocompleteChange('isApplyPfLimit', newValue?.code)
            }
            fullWidth
            disabled={isDisabled || formData.isPfApplicable === '0'}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(6)}
                size="small"
                label="Apply PF Limit"
                variant="outlined"
                required
                error={!!getFieldError('isApplyPfLimit')}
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
                (option) => option.code === formData.isApplyPension
              ) || null
            }
            onChange={(event, newValue) =>
              handleAutocompleteChange('isApplyPension', newValue?.code)
            }
            fullWidth
            disabled={isDisabled || formData.isPfApplicable === '0'}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(6)}
                size="small"
                label="Apply Pension"
                variant="outlined"
                required
                error={!!getFieldError('isApplyPension')}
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
                (option) => option.code === formData.isFixPfBasic
              ) || null
            }
            onChange={(event, newValue) =>
              handleAutocompleteChange('isFixPfBasic', newValue?.code)
            }
            fullWidth
            disabled={isDisabled || formData.isPfApplicable === '0' || formData.isApplyPfLimit === '1'}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(10)}
                size="small"
                label="Fix PF Basic"
                variant="outlined"
                required
                error={!!getFieldError('isFixPfBasic')}
                sx={FIELD_SX}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <DmAutocomplete
            options={paymentModes}
            size="small"
            getOptionLabel={(option) => option.name}
            value={formData.salaryPaymentMode}
            onChange={(event, newValue) =>
              handleAutocompleteChange('salaryPaymentMode', newValue)
            }
            fullWidth
            disabled={isDisabled}
            renderInput={(params) => (
              <DmTextfield
                {...params}
                {...registerTextField(12)}
                size="small"
                label="Salary Payment Mode"
                variant="outlined"
                sx={FIELD_SX}
              />
            )}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <DatePicker
            label="Left On"
            value={formData.leftOn ? dayjs(formData.leftOn) : null}
            onChange={(newValue) => handleDateChange('leftOn', newValue)}
            disabled={isDisabled}
            format="DD-MMM-YYYY"
            slotProps={dpSlot()}
              shouldDisableDate={(date) => {
                return date.isAfter(dayjs(), 'day');
              }}
          />
        </Grid>
        {formData.leftOn && (
          <Grid item xs={12} sm={6} md={3}>
            <DmAutocomplete
              options={masterData?.employeeLeftType}
              size="small"
              getOptionLabel={(option) => option.name}
              value={formData.reason}
              onChange={(event, newValue) =>
                handleAutocompleteChange('reason', newValue)
              }
              fullWidth
              disabled={isDisabled}
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  {...registerTextField(14)}
                  size="small"
                  label="Resignation Reason"
                  variant="outlined"
                  required
                  error={!!getFieldError('reason')}
                  sx={FIELD_SX}
                />
              )}
            />
          </Grid>
        )}
      </Grid>
    </LocalizationProvider>
  );
};

export default Details1;
