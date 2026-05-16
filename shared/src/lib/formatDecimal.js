// Helper function to format the number on blur
export const formatDecimal = (value) => {
  if (value === '' || value === '.') return '0.00';

  // If ends with decimal point, add "00"
  if (value.endsWith('.')) {
    return `${value}00`;
  }

  // If has decimal point but no digits after it
  if (value.includes('.') && value.split('.')[1] === '') {
    return `${value}00`;
  }

  // If has decimal point with only 1 digit after it
  if (value.includes('.') && value.split('.')[1].length === 1) {
    return `${value}0`;
  }

  // If no decimal point at all
  if (!value.includes('.')) {
    return `${value}.00`;
  }

  return value;
};