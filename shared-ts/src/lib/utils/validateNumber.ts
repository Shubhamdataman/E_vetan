/**
 * Validates a numeric string with specified limits before and after decimal.
 * @param value - The numeric string to validate
 * @param maxDigitBeforeDecimal - Maximum digits allowed before the decimal point
 * @param maxDecimal - Maximum digits allowed after the decimal point
 * @returns true if valid, false otherwise
 */
export function validateNumber(
  value: string,
  maxDigitBeforeDecimal: number,
  maxDecimal: number
): boolean {
  if (value === '') return true; // Empty value is allowed

  // 1. Allow only numbers and at most one decimal point
  if (!/^\d*\.?\d*$/.test(value)) return false;

  // 2. Check for multiple decimal points
  if ((value.match(/\./g) || []).length > 1) return false;

  // 3. Split into whole and decimal parts
  const [wholePart = '', decimalPart = ''] = value.split('.');

  // 4. Check length of whole part
  if (wholePart.length > maxDigitBeforeDecimal) return false;

  // 5. Check length of decimal part
  if (decimalPart.length > maxDecimal) return false;

  return true;
}
