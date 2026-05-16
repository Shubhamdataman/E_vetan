// shared-lib/src/reportFilter/ReportFilterPage.tsx

import AssessmentIcon from '@mui/icons-material/Assessment';
import RestartAltIcon from '@mui/icons-material/RestartAlt';
import {
  alpha,
  AppBar,
  Box,
  Checkbox,
  Container,
  Grid,
  IconButton,
  Stack,
  Toolbar,
  Tooltip,
  Typography,
  useMediaQuery,
  useTheme,
} from '@mui/material';
import dayjs from 'dayjs';
import React, { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import type { AnyAction, ThunkDispatch } from '@reduxjs/toolkit';

import { FilterRow } from './FilterRow';
import { buildReportPayload } from './buildReportPayload';
import type { ConfiguredReportConfig, SelectionItem } from './types'; // ← import added
import { useAuthContext } from '../../context/AuthContext';

type AppDispatch = ThunkDispatch<any, unknown, AnyAction>;

// ─── Helpers ──────────────────────────────────────────────────────────────────

const isMissingValue = (value: any): boolean => {
  if (value === null || value === undefined) return true;
  if (Array.isArray(value)) return value.length === 0;
  if (typeof value === 'object' && 'code' in value) return !value.code;
  if (typeof value === 'string' && value.includes('T'))
    return !dayjs(value).isValid();
  return false;
};

// ─── Props ────────────────────────────────────────────────────────────────────

interface ReportFilterPageProps {
  config: ConfiguredReportConfig; // ← only accepts fully configured
  rootSelector: (state: any) => any;
}

// ─── Component ────────────────────────────────────────────────────────────────

const ReportFilterPage: React.FC<ReportFilterPageProps> = ({
  config,
  rootSelector,
}): JSX.Element => {
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('sm'));
  const dispatch = useDispatch<AppDispatch>();
  const { token, selectedSite } = useAuthContext();
  const apiConfig = { headers: { Authorization: token || '' } };

  // ── Redux state ─────────────────────────────────────────────────────────────
  const sliceState = useSelector(rootSelector);
  const fields = sliceState.fields;
  const options = sliceState.options;
  const exportLoading = sliceState.exportLoading;

  // ── Slice actions + thunks ──────────────────────────────────────────────────
  // Safe to destructure directly — prop type guarantees ConfiguredReportConfig
  const {
    setFieldValue,
    setFieldHidden,
    toggleAllHidden,
    resetFields,
    setExportLoading,
  } = config.actions;

  const { fetchAll } = config.thunks;

  // ── Validation state ────────────────────────────────────────────────────────
  const [validationErrors, setValidationErrors] = useState<Set<string>>(
    new Set()
  );
  const [dateRangeError, setDateRangeError] = useState<string | null>(null);
  

  // ── Auto-set selectedSite on mount ──────────────────────────────────────────
  useEffect(() => {
    if (selectedSite?.code != null) {
      const siteItem: SelectionItem = {
        code: String(selectedSite.code),
        name: selectedSite.name ?? String(selectedSite.code),
      };
      dispatch(setFieldValue({ key: 'site', value: [siteItem] }));
    }
  }, [selectedSite?.code]);

  // ── Set default dates on mount ──────────────────────────────────────────────
  useEffect(() => {
    const hasDates = config.filters.some(
      (f) => f.type === 'Date' || f.type === 'MonthYear'
    );
    if (!hasDates) return;

    config.filters.forEach((f) => {
      if (f.type === 'Date' || f.type === 'MonthYear') {
        const defaultVal =
          f.type === 'MonthYear'
            ? dayjs().startOf('month').toISOString()
            : '';
        dispatch(setFieldValue({ key: f.key, value: defaultVal }));
      }
    });
  }, []);

  // ── Fetch all options on mount ──────────────────────────────────────────────
  useEffect(() => {
    Object.keys(config.fetchOptions).forEach((key) => {
      // Skip keys that are dependents — they'll be fetched reactively below
      const hasDeps = Object.values(config.optionDependencies ?? {}).some(
        (deps) => deps.includes(key)
      );
      if (!hasDeps) {
        dispatch(fetchAll({ key, apiConfig, deps: undefined }));
      }
    });
  }, []);

  // ── Re-fetch options when dependencies change ────────────────────────────────
  useEffect(() => {
    if (!config.optionDependencies) return;

    Object.entries(config.optionDependencies).forEach(
      ([dependentKey, depKeys]) => {
        const depValues = depKeys.map((k) => {
          const val = fields[k]?.value as SelectionItem[] | null;
          return (val ?? []).map((v) => v.code).join(',');
        });
        const combinedDeps = depValues.join('|');
        if (combinedDeps) {
          dispatch(
            fetchAll({ key: dependentKey, apiConfig, deps: combinedDeps })
          );
        }
      }
    );
  }, [
    JSON.stringify(
      Object.entries(config.optionDependencies ?? {}).reduce(
        (acc, [, depKeys]) => {
          depKeys.forEach((k) => {
            acc[k] = fields[k]?.value;
          });
          return acc;
        },
        {} as Record<string, any>
      )
    ),
  ]);

  // ── Cross-exclude options ────────────────────────────────────────────────────
  const getOptionsForKey = (key: string): any[] => {
    const raw: any[] = options[key] ?? [];
    const excludeKey = config.crossExcludeOptions?.[key];
    if (!excludeKey) return raw;

    const pairedValue = fields[excludeKey]?.value as SelectionItem | null;
    if (!pairedValue?.code) return raw;

    const filterDef = config.filters.find((f) => f.key === key);
    const getCode = filterDef?.getCode ?? ((o: any) => String(o.code ?? ''));
    return raw.filter((o) => getCode(o) !== pairedValue.code);
  };

  // ── Date change with range validation ───────────────────────────────────────
  const handleDateChange = (key: string, newVal: any) => {
    const isoVal =
      newVal && typeof newVal === 'object' && 'isValid' in newVal
        ? newVal.isValid()
          ? newVal.toISOString()
          : null
        : newVal;

    dispatch(setFieldValue({ key, value: isoVal }));
    setDateRangeError(null);

    const maxDays = config.dateRangeMaxDays;
    if (!maxDays) return;

    const fromRaw = key === 'fromDate' ? isoVal : fields.fromDate?.value;
    const toRaw = key === 'toDate' ? isoVal : fields.toDate?.value;
    const from = fromRaw ? dayjs(fromRaw as string) : null;
    const to = toRaw ? dayjs(toRaw as string) : null;

    if (from?.isValid() && to?.isValid()) {
      if (to.isBefore(from)) {
        setDateRangeError('To Date cannot be before From Date.');
      } else if (to.diff(from, 'day') > maxDays) {
        setDateRangeError(`Date range cannot exceed ${maxDays} days.`);
      }
    }

    if (isoVal) {
      setValidationErrors((prev) => {
        const next = new Set(prev);
        next.delete(key);
        return next;
      });
    }
  };

  // ── Generic field change ─────────────────────────────────────────────────────
  const handleFieldChange = (key: string, value: any) => {
    const filterDef = config.filters.find((f) => f.key === key);
    const isDateType =
      filterDef?.type === 'Date' || filterDef?.type === 'MonthYear';

    if (isDateType) {
      handleDateChange(key, value);
    } else {
      dispatch(setFieldValue({ key, value }));
      if (!isMissingValue(value)) {
        setValidationErrors((prev) => {
          const next = new Set(prev);
          next.delete(key);
          return next;
        });
      }
    }
  };

  // ── Validation ───────────────────────────────────────────────────────────────
  const mandatoryKeys = config.mandatoryKeys ?? ['fromDate', 'toDate'];

  const validate = (): boolean => {
    const errors = new Set<string>();

    mandatoryKeys.forEach((key) => {
      if (isMissingValue(fields[key]?.value)) errors.add(key);
    });

    const maxDays = config.dateRangeMaxDays;
    if (maxDays) {
      const from = fields.fromDate?.value
        ? dayjs(fields.fromDate.value as string)
        : null;
      const to = fields.toDate?.value
        ? dayjs(fields.toDate.value as string)
        : null;

      if (from?.isValid() && to?.isValid()) {
        if (to.isBefore(from)) {
          setDateRangeError('To Date cannot be before From Date.');
          errors.add('toDate');
        } else if (to.diff(from, 'day') > maxDays) {
          setDateRangeError(`Date range cannot exceed ${maxDays} days.`);
          errors.add('toDate');
        } else {
          setDateRangeError(null);
        }
      }
    }

    setValidationErrors(errors);
    return errors.size === 0;
  };

  // ── Export ───────────────────────────────────────────────────────────────────
  const handleExport = async (actionType: string) => {
    if (!validate()) return;

    dispatch(setExportLoading(actionType));

    const captions = Object.fromEntries(
      config.filters.map((f) => [f.key, f.caption])
    );
    const payload = buildReportPayload(
      fields,
      captions,
      config.fieldFormatters
    );

    const buttonDef = config.exportButtons.find((b) => b.type === actionType);
    try {
       await buttonDef?.handler(payload, apiConfig);
      // console.log("handleExport", response);
    } catch (err) {
      console.error(`Export ${actionType} failed:`, err);
    }

    dispatch(setExportLoading(null));
  };

  // ── Reset ────────────────────────────────────────────────────────────────────
  const handleReset = () => {
    dispatch(resetFields());
    setValidationErrors(new Set());
    setDateRangeError(null);
    setTimeout(() => {
      config.filters.forEach((f) => {
        if (f.type === 'Date' || f.type === 'MonthYear') {
          const defaultVal =
            f.type === 'MonthYear'
              ? dayjs().startOf('month').toISOString()
              : dayjs().toISOString();
          dispatch(setFieldValue({ key: f.key, value: defaultVal }));
        }
      });
    }, 0);
  };

  // ── Derived ──────────────────────────────────────────────────────────────────
  const hiddenCount = Object.values(fields).filter((f: any) => f.hidden).length;
  const totalCount = config.filters.length;
  const fromDateValue = fields.fromDate?.value as string | null | undefined;
  const toDateValue = fields.toDate?.value as string | null | undefined;
  const TitleIcon = config.titleIcon ?? AssessmentIcon;

  // ── Render ───────────────────────────────────────────────────────────────────
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        minHeight: '100vh',
        background: '#f3f6fd',
      }}
    >
      {/* AppBar */}
      <AppBar
        position="sticky"
        elevation={0}
        sx={{
          background: 'linear-gradient(90deg,#0d1b6e 0%,#1e3a8a 100%)',
          borderBottom: '1px solid rgba(255,255,255,0.07)',
        }}
      >
        <Toolbar
          sx={{
            minHeight: { xs: 52, sm: 60 },
            px: { xs: 1.5, sm: 2.5, md: 4 },
            gap: 1,
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            spacing={1}
            sx={{ flexGrow: 1, minWidth: 0 }}
          >
            <TitleIcon
              sx={{
                color: '#90caf9',
                fontSize: { xs: 20, sm: 22 },
                flexShrink: 0,
              }}
            />
            <Typography
              sx={{
                color: '#fff',
                fontWeight: 700,
                fontSize: { xs: '0.88rem', sm: '1rem' },
                whiteSpace: 'nowrap',
              }}
            >
              {config.title}
            </Typography>
          </Stack>

          <Tooltip title="Reset all">
            <IconButton
              size="small"
              onClick={handleReset}
              sx={{ color: 'rgba(255,255,255,0.6)' }}
            >
              <RestartAltIcon fontSize="small" />
            </IconButton>
          </Tooltip>

          <Stack direction="row" spacing={0.5}>
            {config.exportButtons.map(({ type, label, icon: Icon, color }) => (
              <Tooltip key={type} title={label}>
                <span>
                  <IconButton
                    size="small"
                    disabled={exportLoading !== null}
                    onClick={() => handleExport(type)}
                    sx={{
                      background: alpha(color, 0.18),
                      color: '#fff',
                      borderRadius: 1.5,
                      p: 0.7,
                      '&:hover': { background: alpha(color, 0.35) },
                    }}
                  >
                    {exportLoading === type ? (
                      <Box
                        component="span"
                        sx={{
                          width: 14,
                          height: 14,
                          borderRadius: '50%',
                          border: '2px solid rgba(255,255,255,0.3)',
                          borderTopColor: '#fff',
                          animation: 'spin 0.8s linear infinite',
                          '@keyframes spin': {
                            to: { transform: 'rotate(360deg)' },
                          },
                          display: 'inline-block',
                        }}
                      />
                    ) : (
                      <Icon sx={{ fontSize: 18 }} />
                    )}
                  </IconButton>
                </span>
              </Tooltip>
            ))}
          </Stack>
        </Toolbar>
      </AppBar>

      {/* Body */}
      <Box
        sx={{
          flexGrow: 1,
          overflowY: 'auto',
          py: { xs: 0, sm: 3 },
          px: { xs: 0, sm: 2, md: 4 },
        }}
      >
        <Container maxWidth="xl" disableGutters={isMobile}>
          <Grid container spacing={{ xs: 0, sm: 2.5 }} alignItems="flex-start">
            <Grid item xs={12}>
              <Box
                sx={{
                  background: '#fff',
                  borderRadius: { xs: 0, sm: 3 },
                  overflow: 'hidden',
                  border: {
                    xs: 'none',
                    sm: `1px solid ${alpha(theme.palette.primary.main, 0.13)}`,
                  },
                  boxShadow: {
                    xs: 'none',
                    sm: '0 4px 28px rgba(15,35,110,0.09)',
                  },
                }}
              >
                {/* Table header */}
                <Box
                  sx={{
                    px: { xs: 1.5, sm: 2.5 },
                    py: 1,
                    display: 'grid',
                    gridTemplateColumns: {
                      xs: '32px 1fr',
                      sm: '32px minmax(140px,200px) 1fr',
                    },
                    alignItems: 'center',
                    gap: 1,
                    background: alpha(theme.palette.primary.main, 0.05),
                    borderBottom: `2px solid ${alpha(
                      theme.palette.primary.main,
                      0.1
                    )}`,
                  }}
                >
                  <Tooltip title="Toggle hide all fields in report">
                    <Checkbox
                      size="small"
                      checked={hiddenCount === totalCount}
                      indeterminate={
                        hiddenCount > 0 && hiddenCount < totalCount
                      }
                      onChange={() => dispatch(toggleAllHidden())}
                      sx={{ p: 0.3 }}
                    />
                  </Tooltip>
                  <Typography
                    sx={{
                      fontSize: '0.67rem',
                      fontWeight: 700,
                      color: 'text.primary',
                      letterSpacing: 0.9,
                    }}
                  >
                    HIDE IN REPORT / FIELD
                  </Typography>
                  <Typography
                    sx={{
                      fontSize: '0.67rem',
                      fontWeight: 700,
                      color: 'text.primary',
                      letterSpacing: 0.9,
                      display: { xs: 'none', sm: 'block' },
                    }}
                  >
                    VALUE
                  </Typography>
                </Box>

                {/* Filter rows */}
                {config.filters.map((f, idx) => (
                  <FilterRow
                    key={f.key}
                    caption={f.caption}
                    filterKey={f.key}
                    type={f.type}
                    options={getOptionsForKey(f.key)}
                    hidden={fields[f.key]?.hidden ?? false}
                    value={fields[f.key]?.value ?? null}
                    onHide={(v) =>
                      dispatch(setFieldHidden({ key: f.key, hidden: v }))
                    }
                    onValue={(v) => handleFieldChange(f.key, v)}
                    isEven={idx % 2 === 0}
                    hasError={validationErrors.has(f.key)}
                    fromDateValue={fromDateValue}
                    toDateValue={toDateValue}
                    mandatoryKeys={mandatoryKeys}
                    colDefs={f.colDefs}
                    getCode={f.getCode}
                    getName={f.getName}
                  />
                ))}

                {/* Date range error */}
                {dateRangeError && (
                  <Box
                    sx={{
                      px: 2.5,
                      py: 1,
                      background: alpha(theme.palette.error.main, 0.08),
                      borderTop: `1px solid ${alpha(
                        theme.palette.error.main,
                        0.2
                      )}`,
                      display: 'flex',
                      alignItems: 'center',
                      gap: 1,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.78rem',
                        color: 'error.main',
                        fontWeight: 600,
                      }}
                    >
                      ⚠ {dateRangeError}
                    </Typography>
                  </Box>
                )}

                {/* Validation summary */}
                {validationErrors.size > 0 && (
                  <Box
                    sx={{
                      px: 2.5,
                      py: 1,
                      background: alpha(theme.palette.error.main, 0.06),
                      borderTop: `1px solid ${alpha(
                        theme.palette.error.main,
                        0.15
                      )}`,
                    }}
                  >
                    <Typography
                      sx={{
                        fontSize: '0.78rem',
                        color: 'error.main',
                        fontWeight: 600,
                      }}
                    >
                      Please fill in the required fields marked with *
                    </Typography>
                  </Box>
                )}
              </Box>
            </Grid>
          </Grid>
        </Container>
      </Box>
    </Box>
  );
};

export default ReportFilterPage;
