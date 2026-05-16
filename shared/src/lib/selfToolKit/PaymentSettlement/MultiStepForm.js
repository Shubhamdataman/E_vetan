import React, { useEffect, useState } from 'react';
import 'react-toastify/dist/ReactToastify.css';

import {
  Box,
  Accordion,
  AccordionSummary,
  AccordionDetails,
  Typography,
  useMediaQuery,
  Grid,
  Button,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import axios from 'axios';
import DmAutocomplete from '../../dmToolKit/DmAutocomplete';
import { getUnixTimestamp } from '../../dateUtils';
import DmTextfield from '../../dmToolKit/DmTextfield';
import { handleKeyDown } from '../../handleKeydown';
import { validateNumber } from '../../validateNumber';
import showToast from '../../toastConfig';
import DmButton from '../../dmToolKit/DmButton';

const MultiStepForm = ({ balance, setBalance, amtToBeCollected }) => {
  const isMobile = useMediaQuery('(max-width:600px)');
  const [activeStep, setActiveStep] = useState(0);
  const [formData, setFormData] = useState({
    selectedRecType: null,
  });
  const [formData1, setFormData1] = useState({});
  const [receiptType, setReceiptType] = useState([]);
  const [paymentMode, setPaymentMode] = useState([]);
  const [acNameTypes, setAcNameTypes] = useState([]);
  const [totalAmountEntered, setTotalAmountEntered] = useState(0);
  const obj = {
    cardTypeCode: '',
    cardNo: '',
    acNameCode: '',
    amount: '',
    cardHolderName: '',
    cardAuthorization: '',
    cardAuthorizationDocId: '',
    cardPhysicalId: '',
    currencyCode: '',
    foreignCurrencyAmount: '',
    conversionRate: '1.0',
    date: getUnixTimestamp,
  };
  //  // console.log('FD!', formData1);

  useEffect(() => {
    // console.log('generatePayload', generatePayload());
  }, [formData1]);

  // Calculate total amount whenever formData1 changes
  // useEffect(() => {
  //   let total = 0;
  //   for (const cardTypeCode in formData1) {
  //     if (formData1[cardTypeCode]?.amount) {
  //       total += parseFloat(formData1[cardTypeCode].amount) || 0;
  //     }
  //   }
  //   setTotalAmountEntered(total);
  //   setBalance(amtToBeCollected - total);
  // }, [formData1, amtToBeCollected, setBalance]);

  // Function to generate the payload
  const generatePayload = () => {
    const payload = [];

    // Loop through each payment mode in formData1
    for (const cardTypeCode in formData1) {
      if (formData1.hasOwnProperty(cardTypeCode)) {
        const paymentData = formData1[cardTypeCode];

        // Only add to payload if there's at least one field with data
        if (
          Object.values(paymentData).some(
            (val) => val !== '' && val !== undefined
          )
        ) {
          const paymentModeObj = paymentMode.find(
            (mode) => mode.cardTypeCode === cardTypeCode
          );

          payload.push({
            cardTypeCode: cardTypeCode,
            cardNo: paymentData.cardNo || '',
            acNameCode: paymentData.acNameCode || '',
            amount: paymentData.amount || '',
            cardHolderName: paymentData.cardHolderName || '',
            cardAuthorization: paymentData.cardAuthorization || '',
            cardAuthorizationDocId: paymentData.cardAuthorizationDocId || '',
            cardPhysicalId: paymentData.cardPhysicalId || '',
            currencyCode: paymentData.currencyCode || '',
            foreignCurrencyAmount: paymentData.foreignCurrencyAmount || '',
            conversionRate: paymentData.conversionRate || '1.0',
            date: paymentData.date || new Date().toISOString().split('T')[0], // current date as default
            // Add any additional fields from paymentModeObj if needed
            ...(paymentModeObj
              ? { cardTypeName: paymentModeObj.cardTypeName }
              : {}),
          });
        }
      }
    }

    return payload;
  };

  const getReceiptType = async () => {
    try {
      const res = await axios.get(
        `http://192.168.6.45:2020/api/posOrder/getRecieveVoucherTypes`
      );

      if (res.status === 200) {
        setReceiptType(res.data);
      } else {
        console.error('Failed to fetch Receipt');
      }
    } catch (error) {
      console.error('Error fetching Receipt Type:', error);
      showToast('error', 'Failed to Receipt Type');
    }
  };

  const getpaymentMode = async () => {
    try {
      const res = await axios.post(
        `http://192.168.6.45:2020/api/selfToolKit/getPaymentMode`,
        {
          cardTypeCsv: '',
        }
      );

      if (res.status === 200) {
        // console.log('paymentMode', res.data);
        setPaymentMode(res.data);

        const initialFormData = {};
        res.data.forEach((item) => {
          initialFormData[item.cardTypeCode] = {};
        });
        setFormData1(initialFormData);
      } else {
        console.error('Failed to fetch Receipt');
      }
    } catch (error) {
      console.error('Error fetching Receipt Type:', error);
      showToast('error', 'Failed to Receipt Type');
    }
  };

  const getAccountNameTypes = async () => {
    try {
      const res = await axios.get(
        `http://192.168.6.45:2020/api/selfToolKit/getAccounts?siteCode=1`
      );
      setAcNameTypes(res?.data);
    } catch (error) {
      console.error(error);
    }
  };

  useEffect(() => {
    getReceiptType();
    getpaymentMode();
    getAccountNameTypes();
  }, []);

  const calculateBalance = (formData) => {
    let total = 0;
    for (const cardTypeCode in formData) {
      if (formData[cardTypeCode]?.amount) {
        total += parseFloat(formData[cardTypeCode].amount) || 0;
      }
    }
    setTotalAmountEntered(total);
    setBalance(amtToBeCollected - total);
    return amtToBeCollected - total; // Return the current balance
  };

  const handleInputChange = (cardTypeCode, field, value) => {
    if (field === 'amount') {
      if (!validateNumber(value, 12, 2)) return;
      const numericValue = parseFloat(value) || 0;
      // Validate amount is not greater than balance
      if (numericValue > amtToBeCollected) {
        return;
      }
    }
    setFormData1((prev) => {
      const newData = {
        ...prev,
        [cardTypeCode]: {
          ...prev[cardTypeCode],
          [field]: value,
        },
      };

      return newData;
    });
  };

  const getACNameOptions = (code) => {
    const options = acNameTypes.filter((_v, _i) => _v?.subcode === code);
    // console.log('options', options);
    return options;
  };
  const renderDynamicFields = (typeName, code, subCode) => {
    switch (typeName.toLowerCase()) {
      case 'cash':
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <DmTextfield
                size="small"
                label="Amount"
                fullWidth
                variant="outlined"
                value={formData1[code]?.amount || ''}
                onChange={(e) =>
                  handleInputChange(code, 'amount', e.target.value)
                }
                required
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <DmAutocomplete
                size="small"
                options={getACNameOptions(subCode) || []}
                getOptionLabel={(option) => option.acName}
                value={formData1[code]?.acNameCode}
                onChange={(event, newValue) =>
                  handleInputChange(code, 'acNameCode', newValue?.subcode)
                }
                renderInput={(params) => (
                  <DmTextfield
                    {...params}
                    // required={true}
                    label="A/c Name"
                    variant="outlined"
                    required
                  />
                )}
              />
            </Grid>
          </Grid>
        );
      case 'credit card':
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <DmTextfield
                size="small"
                label="Card Number"
                fullWidth
                variant="outlined"
                value={formData1[code]?.cardNo || ''}
                onChange={(e) =>
                  handleInputChange(code, 'cardNo', e.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <DmTextfield
                size="small"
                label="Card Holder Name"
                fullWidth
                variant="outlined"
                value={formData1[code]?.cardHolderName || ''}
                onChange={(e) =>
                  handleInputChange(code, 'cardHolderName', e.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <DmTextfield
                size="small"
                label="Amount"
                fullWidth
                variant="outlined"
                value={formData1[code]?.amount || ''}
                onChange={(e) =>
                  handleInputChange(code, 'amount', e.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <DmTextfield
                size="small"
                label="Authorization"
                fullWidth
                variant="outlined"
                value={formData1[code]?.cardAuthorization || ''}
                onChange={(e) =>
                  handleInputChange(code, 'cardAuthorization', e.target.value)
                }
              />
            </Grid>
            <Grid item xs={12} md={6}>
              <DmAutocomplete
                size="small"
                options={getACNameOptions(subCode) || []}
                getOptionLabel={(option) => option.acName}
                value={formData1[code]?.acNameCode}
                onChange={(event, newValue) =>
                  handleInputChange(code, 'acNameCode', newValue?.subcode)
                }
                renderInput={(params) => (
                  <DmTextfield
                    {...params}
                    // required={true}
                    label="A/c Name"
                    variant="outlined"
                  />
                )}
              />
            </Grid>
          </Grid>
        );
      // case 'bill to company':
      //   return (
      //     <Grid container spacing={2}>
      //       <Grid item xs={12} md={6}>
      //         <DmTextfield
      //           size="small"
      //           label="Company Name"
      //           fullWidth
      //           variant="outlined"
      //           value={formData1[code]?.company || ''}
      //           onChange={(e) =>
      //             handleInputChange(code, 'company', e.target.value)
      //           }
      //         />
      //       </Grid>
      //       <Grid item xs={12} md={6}>
      //         <DmTextfield
      //           size="small"
      //           label="Amount"
      //           fullWidth
      //           variant="outlined"
      //           value={formData1[code]?.amount || ''}
      //           onChange={(e) =>
      //             handleInputChange(code, 'amount', e.target.value)
      //           }
      //         />
      //       </Grid>
      //     </Grid>
      //   );
      default:
        return (
          <Grid container spacing={2}>
            <Grid item xs={12} md={6}>
              <DmTextfield
                size="small"
                label="Amount"
                fullWidth
                variant="outlined"
                value={formData1[code]?.amount || ''}
                onChange={(e) =>
                  handleInputChange(code, 'amount', e.target.value)
                }
              />
            </Grid>
          </Grid>
        );
    }
  };

  // Function to prefill remaining balance when accordion is opened
  const handleAccordionChange = (index, cardTypeCode, paymentMode) => {
    // Calculate current balance based on existing form data
    // const currentBalance = calculateBalance(formData1);

    // // console.log('Current balance:', currentBalance); // Debug log

    // If opening an accordion and balance is positive, prefill the amount
    if (activeStep !== index && balance > 0) {
      setFormData1((prev) => {
        const newData = {
          ...prev,
          [cardTypeCode]: {
            ...prev[cardTypeCode],
            amount: balance.toString(),
          },
        };
        // console.log('Updated form data:', newData); // Debug log
        return newData;
      });
    }
    setActiveStep((prev) => (prev === index ? -1 : index));
  };

  const validateCash = () => {};

  const handleSaveAccordion = (paymentMode) => {
    const method = paymentMode.cardTypeName.toLowerCase();
    // console.log("paymentMode", paymentMode);
    if (method === 'cash') {
      const result = validateCash();
    }
    if (method === 'credit card') {
      const result = validateCreditCard();
    }
    calculateBalance(formData1);
  };

  return (
    <Box
      sx={{
        width: 'calc(100% - 26px)',
        margin: 'auto',
      }}
    >
      <div>
        <Grid container spacing={2} sx={{ mb: 0, mt: 1 }}>
          <Grid
            item
            xs={6}
            md={6}
            sx={{ pt: '10px !important', pb: '10px !important' }}
          >
            <DmAutocomplete
              size="small"
              options={receiptType}
              getOptionLabel={(option) => option.name}
              value={formData.selectedRecType}
              onChange={(event, newValue) =>
                setFormData((prev) => ({
                  ...prev,
                  selectedRecType: newValue,
                }))
              }
              renderInput={(params) => (
                <DmTextfield
                  {...params}
                  // required={true}
                  label="Receipt Type"
                  variant="outlined"
                />
              )}
            />
          </Grid>
          <Grid
            item
            xs={6}
            md={6}
            sx={{ pt: '10px !important', pb: '10px !important' }}
          >
            <DmTextfield
              variant="outlined"
              size="small"
              fullWidth
              label="Receipt No."
            />
          </Grid>
        </Grid>
      </div>
      <div
        style={{
          maxHeight: 190,
          overflowY: 'auto',
          padding: '0px 5px',
          paddingBottom: '10px',
        }}
      >
        {paymentMode.map((type, index) => (
          <Accordion
            key={type.cardTypeCode}
            expanded={activeStep === index}
            onChange={() =>
              handleAccordionChange(index, type.cardTypeCode, type.cardTypeName)
            }
          >
            <AccordionSummary
              className="dm-accordion-container"
              expandIcon={<ExpandMoreIcon />}
            >
              <Box>
                <Typography sx={{ fontWeight: 'bold', color: '#4D4D4D' }}>
                  {type.cardTypeName}
                </Typography>
                <Typography
                  sx={{ fontWeight: '500', fontSize: '10px', color: '#4D4D4D' }}
                >
                  {/* Rohit Kumar | XXXX XXXX XXXX XX23 */}
                </Typography>
              </Box>
              <Typography
                sx={{
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  color: '#0A822A',
                }}
              >
                {formData1[type.cardTypeCode].amount || '-'}
              </Typography>
            </AccordionSummary>
            <AccordionDetails>
              {renderDynamicFields(
                type.cardTypeName,
                type.cardTypeCode,
                type.subcode
              )}
              <div style={{ marginTop: '10px' }}>
                <Button
                  variant="contained"
                  onClick={() => handleSaveAccordion(type)}
                >
                  Save
                </Button>
              </div>
            </AccordionDetails>
          </Accordion>
        ))}
      </div>
    </Box>
  );
};

export default MultiStepForm;
