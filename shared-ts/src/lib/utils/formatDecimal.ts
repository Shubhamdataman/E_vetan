/**
 * Formats a numeric string or number to always have 2 decimal places.
 * @param value - The input number or string.
 * @returns Formatted string with 2 decimal places.
 */
export const formatDecimal = (value: string | number): string => {
  if (value === '' || value === '.' || value === null || value === undefined) {
    return '0.00';
  }

  // Convert number to string if necessary
  const strValue = typeof value === 'number' ? value.toString() : value.trim();

  // Check if the value is a valid number
  const numericValue = parseFloat(strValue);
  if (isNaN(numericValue)) return '0.00';

  // Round to 2 decimal places and convert to string
  return numericValue.toFixed(2);
};
