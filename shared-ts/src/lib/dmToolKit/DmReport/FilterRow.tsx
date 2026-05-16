import VisibilityOffIcon from '@mui/icons-material/VisibilityOff';
import {
  alpha,
  Box,
  Checkbox,
  Stack,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import type { Dayjs } from 'dayjs';
import React from 'react';
import { FieldInput } from './FieldInput';
import type { ColDef } from './types';

interface FilterRowProps {
  caption: string;
  filterKey: string;
  type: string;
  options: any[];
  hidden: boolean;
  value: any;
  onHide: (v: boolean) => void;
  onValue: (v: any) => void;
  isEven: boolean;
  hasError?: boolean;
  fromDateValue?: Dayjs | null | string;
  toDateValue?: Dayjs | null | string;
  mandatoryKeys?: string[];
  colDefs?: ColDef[];
  getCode?: (raw: any) => string;
  getName?: (raw: any) => string;
}

export const FilterRow: React.FC<FilterRowProps> = ({
  caption,
  filterKey,
  type,
  options,
  hidden,
  value,
  onHide,
  onValue,
  isEven,
  hasError = false,
  fromDateValue,
  toDateValue,
  mandatoryKeys = [],
  colDefs,
  getCode,
  getName,
}): JSX.Element => {
  const theme = useTheme();
  const isSm = useMediaQuery(theme.breakpoints.down('sm'));

  const hasValue = (() => {
    if (value === null || value === undefined) return false;
    if (Array.isArray(value)) return value.length > 0;
    if (typeof value === 'object' && 'code' in value) return !!value.code;
    return true;
  })();

  const selectedCount =
    (type === 'Select' || type === 'MultiColumnSelect') && Array.isArray(value)
      ? value.length
      : 0;

  const isMandatory = mandatoryKeys.includes(filterKey);

  return (
    <Box
      sx={{
        display: 'grid',
        gridTemplateColumns: isSm
          ? '32px 1fr'
          : '32px minmax(140px, 200px) 1fr',
        gridTemplateRows: isSm ? 'auto auto' : undefined,
        alignItems: 'center',
        gap: { xs: 0.5, sm: 1 },
        px: { xs: 1.5, sm: 2.5 },
        py: { xs: 0.8, sm: 0.7 },
        background: hasError
          ? alpha(theme.palette.error.main, 0.04)
          : hidden
          ? alpha('#ff5252', 0.04)
          : isEven
          ? '#fff'
          : alpha(theme.palette.primary.main, 0.018),
        borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
        borderLeft: hasError
          ? `3px solid ${theme.palette.error.main}`
          : '3px solid transparent',
        transition: 'background 0.15s',
        '&:hover': {
          background: hasError
            ? alpha(theme.palette.error.main, 0.06)
            : alpha(theme.palette.primary.main, 0.04),
        },
      }}
    >
      <Tooltip
        title={hidden ? 'Will be hidden in report' : 'Click to hide in report'}
        placement="right"
      >
        <Checkbox
          size="small"
          checked={hidden}
          onChange={(e) => onHide(e.target.checked)}
          sx={{
            p: 0.3,
            color: hidden ? 'error.main' : alpha('#000', 0.28),
            '&.Mui-checked': { color: 'error.main' },
          }}
        />
      </Tooltip>

      <Stack
        direction="row"
        alignItems="center"
        spacing={0.5}
        sx={isSm ? { gridColumn: '2/3' } : {}}
      >
        {hidden && (
          <VisibilityOffIcon
            sx={{ fontSize: 13, color: 'error.light', flexShrink: 0 }}
          />
        )}
        <Typography
          sx={{
            fontSize: { xs: '0.8rem', sm: '0.82rem' },
            color: hasError
              ? 'error.main'
              : hidden
              ? 'text.disabled'
              : 'text.primary',
            fontWeight: hasValue && !hidden ? 600 : 400,
            textDecoration: hidden ? 'line-through' : 'none',
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis',
          }}
        >
          {caption}
          {isMandatory && (
            <Box
              component="span"
              sx={{ color: 'error.main', ml: 0.3, fontWeight: 700 }}
            >
              *
            </Box>
          )}
        </Typography>
        {selectedCount > 0 && !hidden && (
          <Box
            sx={{
              minWidth: 18,
              height: 18,
              borderRadius: 99,
              background: theme.palette.primary.main,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              flexShrink: 0,
            }}
          >
            <Typography
              sx={{
                fontSize: '0.6rem',
                color: '#fff',
                fontWeight: 700,
                lineHeight: 1,
              }}
            >
              {selectedCount}
            </Typography>
          </Box>
        )}
        {hasError && (
          <Typography
            sx={{
              fontSize: '0.68rem',
              color: 'error.main',
              fontWeight: 600,
              whiteSpace: 'nowrap',
            }}
          >
            Required
          </Typography>
        )}
      </Stack>

      <Box sx={isSm ? { gridColumn: '2/3', pb: 0.5 } : {}}>
        <FieldInput
          filterKey={filterKey}
          type={type}
          options={options}
          value={value}
          onChange={onValue}
          hasError={hasError}
          fromDateValue={fromDateValue}
          toDateValue={toDateValue}
          colDefs={colDefs}
          getCode={getCode}
          getName={getName}
        />
      </Box>
    </Box>
  );
};