type RoundType = 'none' | 'ceil' | 'floor' | 'round';

export function formatAmount(
  value: number,
  roundType: RoundType = 'none'
): number {
  if (!Number.isFinite(value)) {
    return 0;
  }

  const factor = 100;

  let roundedValue: number;

  switch (roundType) {
    case 'ceil':
      roundedValue = Math.ceil(value * factor) / factor;
      break;

    case 'floor':
      roundedValue = Math.floor(value * factor) / factor;
      break;

    case 'round':
      roundedValue = Math.round(value * factor) / factor;
      break;

    default:
      roundedValue = value;
  }

  return Number(roundedValue.toFixed(2));
}
