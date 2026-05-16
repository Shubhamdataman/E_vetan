import React, { useState, useEffect, useCallback } from 'react';
import {
  Box,
  Grid,
  Typography,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableRow,
  Paper,
  MenuItem,
  FormControl,
  Select,
  Divider,
  Card,
  CardContent,
  Stack,
  alpha,
  useTheme,
  Tooltip,
  TableHead,
} from '@mui/material';
import { useDispatch, useSelector } from 'react-redux';
import {
  updateSalaryStructure,
  salaryStructureSetValidationError,
  salaryStructureClearValidationError,
} from '@dataman-erp/redux_states';
import { InfoOutlined, CalculateOutlined } from '@mui/icons-material';
import {
  DmTextfield,
  validateNumber,
  formatDecimal,
} from '@dataman-erp/shared';
import { useFieldNavigation } from '../../../hooks/useFieldNavigation';
import { defaultAllowancesOption, defaultDeductions } from './constants';

const SalaryStructure = ({ isDisabled }) => {
  const employeeData = useSelector((state) => state.employeeMaster);
  const isDailyWagesDisabled = employeeData?.isDailyWages === '1';
  const effectiveIsDisabled = isDisabled || isDailyWagesDisabled;
  const dispatch = useDispatch();
  const theme = useTheme();
  const salaryData = useSelector((state) => state.salaryStructure);
  const details1Data = useSelector((state) => state.details1);
  const allowancesCaption = employeeData?.masterData?.allowancesCaption;
  const [allowancesOptions, setAllowancesOptions] = useState(
    defaultAllowancesOption
  );
  const [deductions, setDeductions] = useState(defaultDeductions);
  const validationErrors = useSelector(
    (state) => state.salaryStructure?.validation?.errors || {}
  );
  const enviroPf = employeeData?.masterData?.hrEpfBasic;
  useEffect(() => {
    if (details1Data?.isApplyPfLimit === '1') {
      const pf =
        Number(salaryData.effectiveBasic || 0) + Number(salaryData.daAmt || 0);
      const finalPf = pf < Number(enviroPf) ? String(pf) : enviroPf;

      // Only dispatch if value actually changed
      if (finalPf !== salaryData.pfBasic) {
        dispatch(updateSalaryStructure({ pfBasic: finalPf }));
      }
    }
    if (
      details1Data?.isApplyPfLimit === '0' &&
      details1Data?.isFixPfBasic === '0'
    ) {
      const pf =
        Number(salaryData.effectiveBasic || 0) + Number(salaryData.daAmt || 0);

      // Only dispatch if value actually changed
      if (String(pf) !== salaryData.pfBasic) {
        dispatch(updateSalaryStructure({ pfBasic: String(pf) }));
      }
    }
  }, [
    details1Data?.isApplyPfLimit,
    details1Data?.isFixPfBasic,
    salaryData.effectiveBasic,
    salaryData.daAmt,
    salaryData.pfBasic, // Include pfBasic to check if it needs update
  ]);

  useEffect(() => {
    if (allowancesCaption && allowancesCaption.length > 0) {
      getAllowancesLabels();
      getDeductionLabels();
    }
  }, [allowancesCaption]);

  const getAllowancesLabels = () => {
    const updatedOptions = defaultAllowancesOption.map((option) => {
      // Find matching caption for this option
      const matchingCaption = allowancesCaption?.find(
        (caption) => caption.code === option.code
      );

      // If found, update the label, otherwise keep the original
      return {
        ...option,
        label: matchingCaption ? matchingCaption.name : option.label,
      };
    });

    setAllowancesOptions(updatedOptions);
  };

  const getDeductionLabels = () => {
    const updatedOptions = defaultDeductions.map((option) => {
      // Find matching caption for this option
      const matchingCaption = allowancesCaption?.find(
        (caption) => caption.code === option.code
      );

      // If found, update the label, otherwise keep the original
      return {
        ...option,
        label: matchingCaption ? matchingCaption.name : option.label,
      };
    });
    setDeductions(updatedOptions);
  };

  const totalFields = 50;
  const { registerTextField, registerAutocomplete } =
    useFieldNavigation(totalFields);

  const [allowanceBaseOptions] = useState([
    { code: 1, name: 'Current Basic' },
    { code: 2, name: 'Effective Basic' },
    { code: 0, name: 'None' },
  ]);

  // Get field error
  const getFieldError = (field) => {
    // console.log('validationErrors:', validationErrors);
    // console.log('field:', field);
    // console.log('value:', validationErrors[field]);
    return validationErrors[field] ? validationErrors[field] : '';
  };

  // Validate number and prevent negative values
  const validateAndHandleInput = (field, value, callback) => {
    if (value === '') {
      callback(field, value);
      return;
    }

    // Check if value is negative
    const numValue = parseFloat(value);
    if (!isNaN(numValue) && numValue < 0) {
      // Optionally show error immediately
      dispatch(
        salaryStructureSetValidationError({
          field,
          error: `${field} cannot be negative`,
        })
      );
      return; // Don't update if negative
    }

    if (validateNumber(value, 9, 2)) {
      callback(field, value);
    }
  };

  // Auto-fill employee data when employeeMaster changes
  useEffect(() => {
    if (employeeData && employeeData.name) {
      const updates = {
        linkWithEmployee: {
          name: employeeData.name,
          code: employeeData.employeeId || '',
        },
        employeeType: employeeData.employeeType?.name || '',
      };
      dispatch(updateSalaryStructure(updates));
    }
  }, [employeeData, dispatch]);

  // Calculate effective basic and DA merger amount
  const calculateEffectiveBasicAndDAMerger = useCallback(() => {
    const currentBasic = parseFloat(salaryData.currentBasic) || 0;
    const agp = parseFloat(salaryData.agp) || 0;
    const basicDaMergerPer = parseFloat(salaryData.basicDaMerger) || 0;

    // Calculate DA Merger Amount
    const basicDaMergerAmt = (currentBasic * basicDaMergerPer) / 100;

    // Calculate Effective Basic (Current Basic + AGP + DA Merger Amount)
    const effectiveBasic = currentBasic + agp + basicDaMergerAmt;

    return {
      effectiveBasic: effectiveBasic.toFixed(2),
      basicDaMergerAmt: basicDaMergerAmt.toFixed(2),
    };
  }, [salaryData.currentBasic, salaryData.agp, salaryData.basicDaMerger]);

  // Calculate gross salary
  const calculateGrossPay = useCallback(() => {
    const currentBasic = parseFloat(salaryData.currentBasic) || 0;
    const agp = parseFloat(salaryData.agp) || 0;
    const basicDaMergerAmt = parseFloat(salaryData.basicDaMergerAmt) || 0;

    let grossSalary = currentBasic + agp + basicDaMergerAmt;

    // List of all allowance amount fields
    const allowanceFields = [
      'daAmt',
      'hraAmt',
      'conveyanceAllowanceAmt',
      'medicalAllowanceAmt',
      'educationAllowanceAmt',
      'cityAllowanceAmt',
      'splAllowanceAmt',
      'dressAllowanceAmt',
      'helperAllowanceAmt',
      'otherAllowance1Amt',
      'otherAllowance2Amt',
      'otherAllowance3Amt',
      'otherAllowance4Amt',
      'otherAllowance5Amt',
    ];

    // Add all allowances
    allowanceFields.forEach((field) => {
      grossSalary += parseFloat(salaryData[field]) || 0;
    });
    //
    // grossSalary -= parseFloat(salaryData.tdsDeductionPm) || 0;
    // grossSalary -= parseFloat(salaryData.otherDeduction1) || 0;
    // grossSalary -= parseFloat(salaryData.otherDeduction2) || 0;

    return grossSalary.toFixed(2);
  }, [
    salaryData.currentBasic,
    salaryData.agp,
    salaryData.basicDaMergerAmt,
    salaryData.daAmt,
    salaryData.hraAmt,
    salaryData.conveyanceAllowanceAmt,
    salaryData.medicalAllowanceAmt,
    salaryData.educationAllowanceAmt,
    salaryData.cityAllowanceAmt,
    salaryData.splAllowanceAmt,
    salaryData.dressAllowanceAmt,
    salaryData.helperAllowanceAmt,
    salaryData.otherAllowance1Amt,
    salaryData.otherAllowance2Amt,
    salaryData.otherAllowance3Amt,
    salaryData.otherAllowance4Amt,
    salaryData.otherAllowance5Amt,
    salaryData.tdsDeductionPm,
    salaryData.otherDeduction1,
    salaryData.otherDeduction2,
  ]);

  // Calculate everything when relevant fields change
  useEffect(() => {
    // Calculate effective basic and DA merger
    const { effectiveBasic, basicDaMergerAmt } =
      calculateEffectiveBasicAndDAMerger();

    // Calculate gross salary
    const grossSalary = calculateGrossPay();

    // Update everything at once to avoid multiple dispatches
    dispatch(
      updateSalaryStructure({
        effectiveBasic,
        basicDaMergerAmt,
        grossSalary,
      })
    );
  }, [calculateEffectiveBasicAndDAMerger, calculateGrossPay, dispatch]);

  // Handle input changes
  const handleInputChange = (field, value) => {
    const updates = { [field]: value };
    console.log('handleInputChange~~Salary', updates);
    // If percentage field changes for allowances
    if (field.endsWith('Per') && value && value.trim() !== '' && field !== 'vpfPer') {
      const amtField = field.replace('Per', 'Amt');
      updates[amtField] = '';

      // Calculate amount if applicable
      const perOnField = field.replace('Per', 'PerOn');
      const perOnValue = salaryData[perOnField];

      if (perOnValue === 1 || perOnValue === 2) {
        const baseField = perOnValue === 1 ? 'currentBasic' : 'effectiveBasic';
        const baseValue = parseFloat(salaryData[baseField]) || 0;
        const calculatedAmount = (baseValue * parseFloat(value)) / 100;
        updates[amtField] = calculatedAmount.toFixed(2);
      }
    }

    // If amount field changes, clear percentage field
    if (field.endsWith('Amt') && value && value.trim() !== '') {
      const perField = field.replace('Amt', 'Per');
      updates[perField] = '';
    }

    // If perOn field changes and there's a percentage value
    if (field.endsWith('PerOn') && value) {
      const perField = field.replace('PerOn', 'Per');
      const percentage = salaryData[perField];

      if (
        percentage &&
        percentage.trim() !== '' &&
        (value === 1 || value === 2)
      ) {
        const baseField = value === 1 ? 'currentBasic' : 'effectiveBasic';
        const baseValue = parseFloat(salaryData[baseField]) || 0;
        const calculatedAmount = (baseValue * parseFloat(percentage)) / 100;
        const amtField = perField.replace('Per', 'Amt');
        updates[amtField] = calculatedAmount.toFixed(2);
      }
    }

    dispatch(updateSalaryStructure(updates));
    if (validationErrors[field] && value) {
      dispatch(salaryStructureClearValidationError({ field }));
    }
  };

  // Handle allowance percentage input with calculation
  const handleAllowanceInput = (field, value, perOnField) => {
    // Check for negative values
    if (value && value.trim() !== '') {
      const numValue = parseFloat(value);
      if (!isNaN(numValue) && numValue < 0) {
        return; // Don't update if negative
      }
    }

    const updates = { [field]: value };

    if (field.endsWith('Per')) {
      // Calculate amount if we have percentage and a valid base
      if (value && value.trim() !== '') {
        const perOnValue = salaryData[perOnField];
        //  // console.log('perOnValue', perOnValue);

        if (perOnValue == 1 || perOnValue == 2) {
          const baseField = perOnValue == 1 ? 'currentBasic' : 'effectiveBasic';
          const baseValue = parseFloat(salaryData[baseField]) || 0;
          const calculatedAmount = (baseValue * parseFloat(value)) / 100;
          const amtField = field.replace('Per', 'Amt');
          updates[amtField] = calculatedAmount.toFixed(2);
        }
      }
    }

    dispatch(updateSalaryStructure(updates));
  };

  // Render allowance row
  const renderAllowanceRow = ({
    label,
    perField,
    amtField,
    perOnField,
    tooltip = '',
  }) => {
    const perOnValue = salaryData[perOnField];
    const baseField = perOnValue === 0;

    return (
      <TableRow
        sx={{
          '&:hover': { bgcolor: alpha(theme.palette.primary.light, 0.05) },
          '& td': { py: 1.25 },
        }}
      >
        <TableCell sx={{ fontWeight: 500, width: '30%' }}>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography variant="body2">{label}</Typography>
            {tooltip && (
              <Tooltip title={tooltip}>
                <InfoOutlined
                  fontSize="small"
                  sx={{ color: 'text.secondary', fontSize: 14 }}
                />
              </Tooltip>
            )}
          </Stack>
        </TableCell>

        <TableCell sx={{ width: '25%' }}>
          {perOnField && (
            <FormControl fullWidth size="small">
              <Select
                value={salaryData[perOnField]}
                onChange={(e) => handleInputChange(perOnField, e.target.value)}
                disabled={isDisabled}
                sx={{ fontSize: '0.8125rem' }}
              >
                {allowanceBaseOptions.map((option) => (
                  <MenuItem
                    key={option.code}
                    value={option.code}
                    sx={{ fontSize: '0.8125rem' }}
                  >
                    {option.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          )}
        </TableCell>

        <TableCell sx={{ width: '22.5%', pr: 1 }}>
          <DmTextfield
            fullWidth
            size="small"
            placeholder="%"
            value={salaryData[perField] || ''}
            onChange={(e) => {
              const newValue = e.target.value;
              if (newValue === '') {
                handleAllowanceInput(perField, e.target.value, perOnField);
                return;
              }
              if (validateNumber(newValue, 2, 2)) {
                handleAllowanceInput(perField, e.target.value, perOnField);
              }
            }}
            disabled={isDisabled || baseField}
            sx={{
              '& .MuiInputBase-input': {
                fontSize: '0.8125rem',
                py: 0.75,
              },
            }}
            InputProps={{
              endAdornment: (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ fontSize: '0.75rem' }}
                >
                  %
                </Typography>
              ),
            }}
          />
        </TableCell>

        <TableCell sx={{ width: '22.5%' }}>
          <DmTextfield
            fullWidth
            size="small"
            placeholder="Amount"
            value={salaryData[amtField] || ''}
            onChange={(e) => {
              const newValue = e.target.value;
              if (newValue === '') {
                handleInputChange(amtField, e.target.value);
                return;
              }
              if (validateNumber(newValue, 9, 2)) {
                handleInputChange(amtField, e.target.value);
              }
            }}
            onBlur={(e) => {
              if (e.target.value !== '') {
                const formattedValue = formatDecimal(e.target.value);
                handleInputChange(amtField, formattedValue);
              }
            }}
            disabled={isDisabled || !baseField}
            sx={{
              '& .MuiInputBase-input': {
                fontSize: '0.8125rem',
                py: 0.75,
                textAlign: 'right',
              },
            }}
          />
        </TableCell>
      </TableRow>
    );
  };

  return (
    <Box sx={{ p: { xs: 2, sm: 3 }, maxWidth: 1200, margin: '0 auto' }}>
      {/* Employee Information Section */}
      {/* <Card elevation={1} sx={{ mb: 3, borderRadius: 2 }}>
        <CardContent>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ color: 'primary.main', mb: 2 }}
          >
            <Stack direction="row" alignItems="center" spacing={1}>
              <CalculateOutlined />
              <span>Employee Information</span>
            </Stack>
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                gutterBottom
                color="text.secondary"
              >
                Link With Employee
              </Typography>
              <DmTextfield
                fullWidth
                size="small"
                value={salaryData.linkWithEmployee?.name || ''}
                disabled
                InputProps={{
                  readOnly: true,
                }}
                sx={{
                  '& .MuiInputBase-input.Mui-disabled': {
                    WebkitTextFillColor: '#2c3e50',
                    fontWeight: 500,
                  },
                }}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                gutterBottom
                color="text.secondary"
              >
                Employee Type
              </Typography>
              <DmTextfield
                fullWidth
                size="small"
                value={salaryData.employeeType || ''}
                disabled
                InputProps={{
                  readOnly: true,
                }}
                sx={{
                  '& .MuiInputBase-input.Mui-disabled': {
                    WebkitTextFillColor: '#2c3e50',
                    fontWeight: 500,
                  },
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Divider sx={{ my: 3 }} /> */}

      {/* Salary Components */}
      <Grid container spacing={3}>
        <Grid item xs={12} lg={12}>
          <Card elevation={1} sx={{ borderRadius: 2 }}>
            <CardContent>
              <Typography
                variant="h6"
                gutterBottom
                sx={{
                  color: 'primary.main',
                  mb: 2,
                  textDecoration: 'underline',
                }}
              >
                Salary Components
              </Typography>

              <Grid container spacing={3}>
                {/* Current Basic */}
                <Grid item xs={12} md={2.4}>
                  <Typography
                    variant="subtitle2"
                    fontWeight="bold"
                    gutterBottom
                    color="text.secondary"
                  >
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <span>Current Basic (GB) *</span>
                      <Tooltip title="Base salary for calculations">
                        <InfoOutlined
                          fontSize="small"
                          sx={{ color: 'text.secondary', fontSize: 16 }}
                        />
                      </Tooltip>
                    </Stack>
                  </Typography>
                  <DmTextfield
                    fullWidth
                    size="small"
                    placeholder="0.00"
                    value={salaryData.currentBasic || ''}
                    onChange={(e) => {
                      validateAndHandleInput(
                        'currentBasic',
                        e.target.value,
                        handleInputChange
                      );
                    }}
                    onBlur={(e) => {
                      if (e.target.value !== '') {
                        const formattedValue = formatDecimal(e.target.value);
                        handleInputChange('currentBasic', formattedValue);
                      }
                    }}
                    disabled={isDisabled}
                    InputProps={{
                      startAdornment: (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        ></Typography>
                      ),
                    }}
                    sx={{
                      backgroundColor: alpha(theme.palette.info.light, 0.1),
                    }}
                    {...registerTextField(0)}
                    required
                    error={!!getFieldError('currentBasic')}
                    // helperText={getFieldError('currentBasic')}
                  />
                </Grid>

                {/* AGP */}
                <Grid item xs={12} md={2.4}>
                  <Typography
                    variant="subtitle2"
                    fontWeight="bold"
                    gutterBottom
                    color="text.secondary"
                  >
                    AGP
                  </Typography>
                  <DmTextfield
                    fullWidth
                    size="small"
                    placeholder="Additional Grade Pay"
                    value={salaryData.agp || ''}
                    onChange={(e) => {
                      validateAndHandleInput(
                        'agp',
                        e.target.value,
                        handleInputChange
                      );
                    }}
                    onBlur={(e) => {
                      if (e.target.value !== '') {
                        const formattedValue = formatDecimal(e.target.value);
                        handleInputChange('agp', formattedValue);
                      }
                    }}
                    disabled={isDisabled}
                    InputProps={{
                      startAdornment: (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        ></Typography>
                      ),
                    }}
                    {...registerTextField(1)}
                    error={getFieldError('agp')?.includes('negative')}
                    helperText={
                      getFieldError('agp')?.includes('negative')
                        ? getFieldError('agp')
                        : ''
                    }
                  />
                </Grid>

                {/* Basic DA Merger - Percentage */}
                <Grid item xs={12} md={2.4}>
                  <Typography
                    variant="subtitle2"
                    fontWeight="bold"
                    gutterBottom
                    color="text.secondary"
                  >
                    <Stack direction="row" alignItems="center" spacing={0.5}>
                      <span>Basic DA Merger (%)</span>
                      <Tooltip title="Percentage to merge DA with Basic">
                        <InfoOutlined
                          fontSize="small"
                          sx={{ color: 'text.secondary', fontSize: 16 }}
                        />
                      </Tooltip>
                    </Stack>
                  </Typography>
                  <DmTextfield
                    fullWidth
                    size="small"
                    placeholder="Percentage"
                    value={salaryData.basicDaMerger || ''}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      if (newValue === '') {
                        handleInputChange('basicDaMerger', newValue);
                        return;
                      }
                      // Check for negative percentage
                      const numValue = parseFloat(newValue);
                      if (!isNaN(numValue) && numValue < 0) {
                        return; // Don't allow negative percentages
                      }
                      if (validateNumber(newValue, 2, 2)) {
                        handleInputChange('basicDaMerger', newValue);
                      }
                    }}
                    disabled={isDisabled}
                    InputProps={{
                      endAdornment: (
                        <Typography variant="caption" color="text.secondary">
                          %
                        </Typography>
                      ),
                    }}
                  />
                </Grid>

                {/* Basic DA Merger - Amount */}
                <Grid item xs={12} md={2.4}>
                  <Typography
                    variant="subtitle2"
                    fontWeight="bold"
                    gutterBottom
                    color="text.secondary"
                  >
                    Basic DA Merger Amount
                  </Typography>
                  <DmTextfield
                    fullWidth
                    size="small"
                    value={salaryData.basicDaMergerAmt || '0.00'}
                    disabled
                    sx={{
                      '& .MuiInputBase-input.Mui-disabled': {
                        WebkitTextFillColor: theme.palette.info.dark,
                        fontWeight: 500,
                      },
                    }}
                  />
                </Grid>

                {/* Effective Basic */}
                <Grid item xs={12} md={2.4}>
                  <Typography
                    variant="subtitle2"
                    fontWeight="bold"
                    gutterBottom
                    color="text.secondary"
                  >
                    Effective Basic
                  </Typography>
                  <DmTextfield
                    fullWidth
                    size="small"
                    value={salaryData.effectiveBasic || '0.00'}
                    disabled
                    sx={{
                      fontWeight: 'bold',
                      '& .MuiInputBase-input.Mui-disabled': {
                        WebkitTextFillColor: theme.palette.success.dark,
                        fontWeight: 600,
                      },
                      backgroundColor: alpha(theme.palette.warning.light, 0.1),
                    }}
                  />
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Divider sx={{ my: 4 }} />

      {/* Allowances Section */}
      <Card elevation={1} sx={{ borderRadius: 2, mb: 3 }}>
        <CardContent sx={{ p: { xs: 2, sm: 3 } }}>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ color: 'primary.main', mb: 2 }}
          >
            Allowances & Benefits
          </Typography>

          <TableContainer
            component={Paper}
            elevation={0}
            sx={{
              border: '1px solid #e0e0e0',
              borderRadius: 1,
              // maxHeight: 500, // Optional: limit height with scroll
              overflow: 'auto',
            }}
          >
            <Table
              size="small"
              stickyHeader // Optional: makes header stick when scrolling
              sx={{
                '& .MuiTableCell-root': {
                  py: 1,
                },
              }}
            >
              <TableHead>
                <TableRow
                  sx={{ bgcolor: alpha(theme.palette.primary.light, 0.1) }}
                >
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      py: 1.25,
                      fontSize: '0.875rem',
                      width: '30%',
                    }}
                  >
                    Allowance
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      py: 1.25,
                      fontSize: '0.875rem',
                      width: '25%',
                    }}
                  >
                    Applicable On
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      py: 1.25,
                      fontSize: '0.875rem',
                      width: '22.5%',
                    }}
                  >
                    Percentage
                  </TableCell>
                  <TableCell
                    sx={{
                      fontWeight: 600,
                      py: 1.25,
                      fontSize: '0.875rem',
                      width: '22.5%',
                    }}
                  >
                    Amount
                  </TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {/* DA */}
                {renderAllowanceRow({
                  label: 'Dearness Allowance (DA)',
                  perField: 'daPer',
                  amtField: 'daAmt',
                  perOnField: 'daPerOn',
                  tooltip: 'Applicable on Current Basic or Effective Basic',
                })}

                {/* HRA */}
                {renderAllowanceRow({
                  label: 'House Rent Allowance (HRA)',
                  perField: 'hraPer',
                  amtField: 'hraAmt',
                  perOnField: 'hraPerOn',
                  tooltip: 'House rent allowance percentage or fixed amount',
                })}

                {/* Conveyance Allowance */}
                {renderAllowanceRow({
                  label: 'Conveyance Allowance',
                  perField: 'conveyanceAllowancePer',
                  amtField: 'conveyanceAllowanceAmt',
                  perOnField: 'conveyanceAllowancePerOn',
                })}

                {/* Medical Allowance */}
                {renderAllowanceRow({
                  label: 'Medical Allowance',
                  perField: 'medicalAllowancePer',
                  amtField: 'medicalAllowanceAmt',
                  perOnField: 'medicalAllowancePerOn',
                })}

                {/* Education Allowance */}
                {renderAllowanceRow({
                  label: 'Education Allowance',
                  perField: 'educationAllowancePer',
                  amtField: 'educationAllowanceAmt',
                  perOnField: 'educationAllowancePerOn',
                })}

                {/* City Allowance */}
                {renderAllowanceRow({
                  label: 'City Allowance',
                  perField: 'cityAllowancePer',
                  amtField: 'cityAllowanceAmt',
                  perOnField: 'cityAllowancePerOn',
                })}

                {/* Special Allowance */}
                {renderAllowanceRow({
                  label: 'Special Allowance',
                  perField: 'splAllowancePer',
                  amtField: 'splAllowanceAmt',
                  perOnField: 'splAllowancePerOn',
                })}

                {/* Dress Allowance */}
                {renderAllowanceRow({
                  label: 'Dress Allowance',
                  perField: 'dressAllowancePer',
                  amtField: 'dressAllowanceAmt',
                  perOnField: 'dressAllowancePerOn',
                })}

                {/* Helper Allowance */}
                {renderAllowanceRow({
                  label: 'Helper Allowance',
                  perField: 'helperAllowancePer',
                  amtField: 'helperAllowanceAmt',
                  perOnField: 'helperAllowancePerOn',
                })}

                {/* Other Allowances 1-5 */}
                {allowancesOptions.map((item, index) => (
                  <React.Fragment key={index}>
                    {renderAllowanceRow({
                      label: item.label,
                      perField: item.perField,
                      amtField: item.amtField,
                      perOnField: item.perOnField,
                    })}
                  </React.Fragment>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </CardContent>
      </Card>

      <Divider sx={{ my: 4 }} />

      {/* Gross Salary Summary Section */}
      <Card elevation={1} sx={{ borderRadius: 2, mb: 3 }}>
        <CardContent>
          <Grid container spacing={3} alignItems="center">
            <Grid item xs={12} sm={6} md={4} lg={3}>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                gutterBottom
                color="text.secondary"
              >
                Gross Salary
              </Typography>
              <DmTextfield
                fullWidth
                size="small"
                value={`${(parseFloat(salaryData.grossSalary) || 0).toFixed(
                  2
                )}`}
                disabled
                sx={{
                  '& .MuiInputBase-input.Mui-disabled': {
                    WebkitTextFillColor: theme.palette.warning.dark,
                    fontSize: '1.1rem',
                    fontWeight: 700,
                  },
                  backgroundColor: alpha(theme.palette.warning.light, 0.1),
                  borderRadius: 1,
                  '& .MuiOutlinedInput-notchedOutline': {
                    borderColor: theme.palette.warning.light,
                  },
                }}
              />
            </Grid>
            <Grid item xs={12} sm={6} md={3}>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                gutterBottom
                color="text.secondary"
              >
                PF Basic
              </Typography>
              <DmTextfield
                fullWidth
                size="small"
                placeholder="0.00"
                value={salaryData.pfBasic || ''}
                onChange={(e) => {
                  const newValue = e.target.value;
                  if (newValue === '') {
                    handleInputChange('pfBasic', e.target.value);
                    return;
                  }
                  const maxPf =
                    Number(salaryData.effectiveBasic || 0) +
                    Number(salaryData.daAmt || 0);

                  if (
                    validateNumber(newValue, 9, 2) &&
                    maxPf >= parseFloat(newValue)
                  ) {
                    handleInputChange('pfBasic', e.target.value);
                  }
                }}
                onBlur={(e) => {
                  if (e.target.value !== '') {
                    const formattedValue = formatDecimal(e.target.value);
                    handleInputChange('pfBasic', formattedValue);
                  }
                }}
                disabled={
                  isDisabled ||
                  details1Data?.isPfApplicable === '0' ||
                  details1Data?.isApplyPfLimit === '1' ||
                  details1Data?.isFixPfBasic === '0'
                }
                InputProps={{
                  startAdornment: (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    ></Typography>
                  ),
                }}
                {...registerTextField(0)}
              />
            </Grid>
            {/* Voluntary PF Added */}
            <Grid item xs={12} md={2.4}>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                gutterBottom
                color="text.secondary"
              >
                <Stack direction="row" alignItems="center" spacing={0.5}>
                  <span> Voluntary PF (%)</span>
                  <Tooltip title="Percentage for Voluntary PF">
                    <InfoOutlined
                      fontSize="small"
                      sx={{ color: 'text.secondary', fontSize: 16 }}
                    />
                  </Tooltip>
                </Stack>
              </Typography>
              <DmTextfield
                fullWidth
                size="small"
                placeholder="Percentage"
                value={salaryData.vpfPer || ''}
                onChange={(e) => {
                  const newValue = e.target.value;
                  if (newValue === '') {
                    handleInputChange('vpfPer', newValue);
                    return;
                  }
                  // Check for negative percentage
                  const numValue = parseFloat(newValue);
                  if (!isNaN(numValue) && numValue < 0) {
                    return; // Don't allow negative percentages
                  }
                  if (validateNumber(newValue, 2, 2)) {
                    handleInputChange('vpfPer', newValue);
                  }
                }}
                disabled={isDisabled}
                InputProps={{
                  endAdornment: (
                    <Typography variant="caption" color="text.secondary">
                      %
                    </Typography>
                  ),
                }}
              />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      {/* Deductions Section */}
      <Card elevation={1} sx={{ borderRadius: 2 }}>
        <CardContent>
          <Typography
            variant="h6"
            gutterBottom
            sx={{ color: 'primary.main', mb: 2 }}
          >
            Deductions
          </Typography>

          <Grid container spacing={3}>
            <Grid item xs={12} sm={6} md={3}>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                gutterBottom
                color="text.secondary"
              >
                TDS Deduction PM
              </Typography>
              <DmTextfield
                fullWidth
                size="small"
                placeholder="0.00"
                value={salaryData.tdsDeductionPm || ''}
                onChange={(e) => {
                  const newValue = e.target.value;
                  if (newValue === '') {
                    handleInputChange('tdsDeductionPm', e.target.value);
                    return;
                  }
                  if (validateNumber(newValue, 9, 2)) {
                    handleInputChange('tdsDeductionPm', e.target.value);
                  }
                }}
                onBlur={(e) => {
                  if (e.target.value !== '') {
                    const formattedValue = formatDecimal(e.target.value);
                    handleInputChange('tdsDeductionPm', formattedValue);
                  }
                }}
                disabled={isDisabled}
                InputProps={{
                  startAdornment: (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    ></Typography>
                  ),
                }}
                {...registerTextField(1)}
              />
            </Grid>

            {deductions.map((item, index) => {
              return (
                <Grid item xs={12} sm={6} md={3} key={index}>
                  <Typography
                    variant="subtitle2"
                    fontWeight="bold"
                    gutterBottom
                    color="text.secondary"
                  >
                    {item.label}
                  </Typography>
                  <DmTextfield
                    fullWidth
                    size="small"
                    placeholder="0.00"
                    value={salaryData[item.value] || ''}
                    onChange={(e) => {
                      const newValue = e.target.value;
                      if (newValue === '') {
                        handleInputChange(item.value, e.target.value);
                        return;
                      }
                      if (validateNumber(newValue, 9, 2)) {
                        handleInputChange(item.value, e.target.value);
                      }
                    }}
                    onBlur={(e) => {
                      if (e.target.value !== '') {
                        const formattedValue = formatDecimal(e.target.value);
                        handleInputChange(item.value, formattedValue);
                      }
                    }}
                    disabled={isDisabled}
                    InputProps={{
                      startAdornment: (
                        <Typography
                          variant="caption"
                          color="text.secondary"
                        ></Typography>
                      ),
                    }}
                  />
                </Grid>
              );
            })}

            {/* <Grid item xs={12} sm={6} md={3}>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                gutterBottom
                color="text.secondary"
              >
                Other Deduction - 1
              </Typography>
              <DmTextfield
                fullWidth
                size="small"
                placeholder="0.00"
                value={salaryData.otherDeduction1 || ''}
                onChange={(e) => {
                  const newValue = e.target.value;
                  if (newValue === '') {
                    handleInputChange('otherDeduction1', e.target.value);
                    return;
                  }
                  if (validateNumber(newValue, 9, 2)) {
                    handleInputChange('otherDeduction1', e.target.value);
                  }
                }}
                onBlur={(e) => {
                  if (e.target.value !== '') {
                    const formattedValue = formatDecimal(e.target.value);
                    handleInputChange('otherDeduction1', formattedValue);
                  }
                }}
                disabled={isDisabled}
                InputProps={{
                  startAdornment: (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    ></Typography>
                  ),
                }}
                {...registerTextField(2)}
              />
            </Grid>

            <Grid item xs={12} sm={6} md={3}>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                gutterBottom
                color="text.secondary"
              >
                Other Deduction - 2
              </Typography>
              <DmTextfield
                fullWidth
                size="small"
                placeholder="0.00"
                value={salaryData.otherDeduction2 || ''}
                onChange={(e) =>
                  handleInputChange('otherDeduction2', e.target.value)
                }
                disabled={isDisabled}
                InputProps={{
                  startAdornment: (
                    <Typography
                      variant="caption"
                      color="text.secondary"
                    ></Typography>
                  ),
                }}
                {...registerTextField(3)}
              />
            </Grid> */}
            {/* 
            <Grid item xs={12} sm={6} md={3}>
              <Typography
                variant="subtitle2"
                fontWeight="bold"
                gutterBottom
                color="text.secondary"
              >
                Net Salary Preview
              </Typography>
              <DmTextfield
                fullWidth
                size="small"
                value={`${(parseFloat(salaryData.grossSalary) || 0).toFixed(
                  2
                )}`}
                disabled
                sx={{
                  fontWeight: 'bold',
                  '& .MuiInputBase-input.Mui-disabled': {
                    WebkitTextFillColor: theme.palette.success.dark,
                    fontWeight: 600,
                  },
                }}
              />
            </Grid> */}
          </Grid>
        </CardContent>
      </Card>
    </Box>
  );
};

export default SalaryStructure;
