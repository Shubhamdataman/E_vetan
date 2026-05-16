// export const validateNumber = (value, maxDigit, maxDecimal) => {
//  // 1. Basic validation - allow only numbers and decimal point
//     if (value !== '' && !/^[0-9]*\.?[0-9]*$/.test(value)) {
//       return false;
//     }

//     // 2. Check for more than one decimal point
//     if ((value.match(/\./g) || []).length > 1) {
//       return false;
//     }

//     // 3. Split into whole and decimal parts
//     const parts = value.split('.');
//     const wholePart = parts[0] || '';
//     const decimalPart = parts[1] || '';

//     // 4. Validate maximum digits (whole + decimal parts)
//     if (wholePart.length + decimalPart.length > maxDigit) {
//       return false;
//     }

//     // 5. Validate maximum decimal places
//     if (decimalPart.length > maxDecimal) {
//       return false;
//     }

//     return true
// }

export const validateNumber = (value, maxDigitbeforeDecimal, maxDecimal) => {
  // 1. Basic validation - allow only numbers and decimal point
  if (value !== '' && !/^[0-9]*\.?[0-9]*$/.test(value)) {
    return false;
  }

  // 2. Check for more than one decimal point
  if ((value.match(/\./g) || []).length > 1) {
    return false;
  }

  // 3. Split into whole and decimal parts
  const parts = value.split('.');
  const wholePart = parts[0] || '';
  const decimalPart = parts[1] || '';

  // 4. Validate maximum digits for whole part only (6 digits)
  if (wholePart.length > maxDigitbeforeDecimal) {
    return false;
  }

  // 5. Validate maximum decimal places
  if (decimalPart.length > maxDecimal) {
    return false;
  }

  return true;
};


