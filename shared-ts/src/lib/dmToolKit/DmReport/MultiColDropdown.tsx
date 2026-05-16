// shared-lib/src/reportFilter/MultiColDropdown.tsx

import CheckBoxIcon from '@mui/icons-material/CheckBox';
import CheckBoxOutlineBlankIcon from '@mui/icons-material/CheckBoxOutlineBlank';
import CloseIcon from '@mui/icons-material/Close';
import KeyboardArrowDownIcon from '@mui/icons-material/KeyboardArrowDown';
import SearchIcon from '@mui/icons-material/Search';
import {
  alpha,
  Box,
  Button,
  Checkbox,
  Chip,
  ClickAwayListener,
  Fade,
  IconButton,
  InputAdornment,
  Paper,
  Popper,
  Stack,
  TextField,
  Tooltip,
  Typography,
  useTheme,
} from '@mui/material';
import React, { useEffect, useRef, useState } from 'react';
import type { ColDef, SelectionItem } from './types';

interface MultiColDropdownProps {
  colDefs: ColDef[];
  options: any[];
  multiSelect: boolean;
  value: SelectionItem[] | SelectionItem | null;
  onChange: (v: SelectionItem[] | SelectionItem | null) => void;
  getCode: (o: any) => string;
  getName: (o: any) => string;
  placeholder?: string;
  hasError?: boolean;
}

export const MultiColDropdown: React.FC<MultiColDropdownProps> = ({
  colDefs,
  options,
  multiSelect,
  value,
  onChange,
  getCode,
  getName,
  placeholder = 'Select…',
  hasError = false,
}): JSX.Element => {
  const theme = useTheme();
  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState('');
  const anchorRef = useRef<HTMLDivElement>(null);

  const filtered = options.filter((o) =>
    colDefs.some((c) =>
      String(o[c.key] ?? '')
        .toLowerCase()
        .includes(search.toLowerCase())
    )
  );

  const isSelected = (o: any): boolean => {
    const code = getCode(o);
    if (multiSelect)
      return (value as SelectionItem[]).some((v) => v.code === code);
    return (value as SelectionItem | null)?.code === code;
  };

  const toggle = (o: any): void => {
    const item: SelectionItem = { code: getCode(o), name: getName(o) };
    if (multiSelect) {
      const arr = (value as SelectionItem[]) || [];
      onChange(
        isSelected(o) ? arr.filter((v) => v.code !== item.code) : [...arr, item]
      );
    } else {
      onChange(isSelected(o) ? null : item);
      setOpen(false);
      setSearch('');
    }
  };

  const selectedLabels: string[] = multiSelect
    ? (value as SelectionItem[]).map((v) => v.name)
    : value
    ? [(value as SelectionItem).name]
    : [];

  const gridCols = colDefs
    .map((c) => (typeof c.width === 'number' ? `${c.width}px` : c.width))
    .join(' ');

  useEffect(() => {
    const h = (e: KeyboardEvent) => { if (e.key === 'Escape') setOpen(false); };
    document.addEventListener('keydown', h);
    return () => document.removeEventListener('keydown', h);
  }, []);

  const allFiltered = filtered.length > 0 && filtered.every((o) => isSelected(o));
  const someFiltered = filtered.some((o) => isSelected(o)) && !allFiltered;

  const borderColor = hasError
    ? theme.palette.error.main
    : open
    ? theme.palette.primary.main
    : alpha('#000', 0.23);

  const boxShadow = hasError
    ? `0 0 0 2px ${alpha(theme.palette.error.main, 0.15)}`
    : open
    ? `0 0 0 2px ${alpha(theme.palette.primary.main, 0.15)}`
    : 'none';

  return (
    <ClickAwayListener onClickAway={() => { setOpen(false); setSearch(''); }}>
      <Box sx={{ position: 'relative', width: '100%' }}>

        {/* ── Trigger ── */}
        <Box
          ref={anchorRef}
          onClick={() => setOpen((p) => !p)}
          sx={{
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: 0.4,
            minHeight: 34,
            px: 1,
            py: 0.4,
            border: '1px solid',
            borderColor,
            borderRadius: 1.5,
            cursor: 'pointer',
            background: '#fff',
            transition: 'border-color 0.15s',
            boxShadow,
            '&:hover': {
              borderColor: hasError
                ? theme.palette.error.main
                : theme.palette.primary.main,
            },
          }}
        >
          {selectedLabels.length === 0 ? (
            <Typography sx={{
              fontSize: '0.78rem',
              color: hasError ? theme.palette.error.main : '#bbb',
              userSelect: 'none',
              flexGrow: 1,
            }}>
              {placeholder}
            </Typography>
          ) : (
            <>
              {selectedLabels.slice(0, 2).map((lbl) => (
                <Chip
                  key={lbl}
                  label={lbl}
                  size="small"
                  sx={{
                    fontSize: '0.68rem',
                    height: 20,
                    background: alpha(theme.palette.primary.main, 0.1),
                    color: 'primary.dark',
                    fontWeight: 600,
                    '& .MuiChip-label': { px: 0.8 },
                  }}
                />
              ))}
              {selectedLabels.length > 2 && (
                <Chip
                  label={`+${selectedLabels.length - 2}`}
                  size="small"
                  sx={{
                    fontSize: '0.65rem',
                    height: 20,
                    background: alpha(theme.palette.primary.main, 0.07),
                    color: 'primary.main',
                  }}
                />
              )}
            </>
          )}
          <Box sx={{ ml: 'auto', display: 'flex', alignItems: 'center', pl: 0.5, flexShrink: 0 }}>
            {selectedLabels.length > 0 && (
              <IconButton
                size="small"
                onClick={(e) => { e.stopPropagation(); onChange(multiSelect ? [] : null); }}
                sx={{ p: 0.2 }}
              >
                <CloseIcon sx={{ fontSize: 13, color: 'text.primary' }} />
              </IconButton>
            )}
            <KeyboardArrowDownIcon sx={{
              fontSize: 18,
              color: 'text.primary',
              transition: 'transform 0.2s',
              transform: open ? 'rotate(180deg)' : 'none',
            }} />
          </Box>
        </Box>

        {/* ── Popper ── */}
        <Popper
          open={open}
          anchorEl={anchorRef.current}
          placement="bottom-start"
          transition
          style={{
            zIndex: 1400,
            width: anchorRef.current
              ? Math.max(anchorRef.current.offsetWidth, 400)
              : 400,
          }}
        >
          {({ TransitionProps }) => (
            <Fade {...TransitionProps} timeout={160}>
              <Paper
                elevation={8}
                sx={{
                  mt: 0.5,
                  borderRadius: 2,
                  overflow: 'hidden',
                  border: `1px solid ${alpha(theme.palette.primary.main, 0.15)}`,
                  boxShadow: '0 8px 32px rgba(15,35,110,0.14)',
                }}
              >
                {/* Search */}
                <Box sx={{
                  px: 1.5, py: 1,
                  borderBottom: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                  background: alpha(theme.palette.primary.main, 0.03),
                }}>
                  <TextField
                    size="small"
                    fullWidth
                    autoFocus
                    placeholder="Search…"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <SearchIcon sx={{ fontSize: 16, color: 'text.primary' }} />
                        </InputAdornment>
                      ),
                      endAdornment: search ? (
                        <InputAdornment position="end">
                          <IconButton size="small" onClick={() => setSearch('')} sx={{ p: 0.2 }}>
                            <CloseIcon sx={{ fontSize: 13 }} />
                          </IconButton>
                        </InputAdornment>
                      ) : null,
                    }}
                    sx={{ '& .MuiOutlinedInput-root': { fontSize: '0.8rem', borderRadius: 1.5 } }}
                  />
                </Box>

                {/* Column headers */}
                <Box sx={{
                  display: 'grid',
                  gridTemplateColumns: `${multiSelect ? '28px ' : ''}${gridCols}`,
                  px: 1, py: 0.6, gap: 1,
                  borderBottom: `2px solid ${alpha(theme.palette.primary.main, 0.1)}`,
                  background: alpha(theme.palette.primary.main, 0.05),
                }}>
                  {multiSelect && (
                    <Checkbox
                      size="small"
                      checked={allFiltered}
                      indeterminate={someFiltered}
                      onChange={() => {
                        if (allFiltered) {
                          onChange(
                            (value as SelectionItem[]).filter(
                              (v) => !filtered.find((o) => getCode(o) === v.code)
                            )
                          );
                        } else {
                          const toAdd = filtered
                            .filter((o) => !isSelected(o))
                            .map((o) => ({ code: getCode(o), name: getName(o) }));
                          onChange([...(value as SelectionItem[]), ...toAdd]);
                        }
                      }}
                      sx={{ p: 0.3 }}
                    />
                  )}
                  {colDefs.map((col) => (
                    <Typography key={col.key} sx={{
                      fontSize: '0.65rem',
                      fontWeight: 700,
                      color: 'primary.main',
                      letterSpacing: 0.8,
                      textTransform: 'uppercase',
                      whiteSpace: 'nowrap',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                    }}>
                      {col.header}
                    </Typography>
                  ))}
                </Box>

                {/* Rows */}
                <Box sx={{ maxHeight: 240, overflowY: 'auto' }}>
                  {filtered.length === 0 ? (
                    <Box sx={{ py: 3, textAlign: 'center' }}>
                      <Typography sx={{ fontSize: '0.78rem', color: 'text.primary' }}>
                        No results found
                      </Typography>
                    </Box>
                  ) : (
                    filtered.map((opt, idx) => {
                      const sel = isSelected(opt);
                      return (
                        <Box
                          key={getCode(opt)}
                          onClick={() => toggle(opt)}
                          sx={{
                            display: 'grid',
                            gridTemplateColumns: `${multiSelect ? '28px ' : ''}${gridCols}`,
                            alignItems: 'center',
                            px: 1, py: 0.55, gap: 1,
                            cursor: 'pointer',
                            background: sel
                              ? alpha(theme.palette.primary.main, 0.07)
                              : idx % 2 === 0
                              ? '#fff'
                              : alpha(theme.palette.primary.main, 0.018),
                            borderBottom: `1px solid ${alpha(theme.palette.divider, 0.4)}`,
                            transition: 'background 0.1s',
                            '&:hover': { background: alpha(theme.palette.primary.main, 0.1) },
                          }}
                        >
                          {multiSelect && (
                            <Checkbox
                              size="small"
                              checked={sel}
                              onChange={() => toggle(opt)}
                              onClick={(e) => e.stopPropagation()}
                              icon={<CheckBoxOutlineBlankIcon sx={{ fontSize: 16 }} />}
                              checkedIcon={<CheckBoxIcon sx={{ fontSize: 16 }} />}
                              sx={{ p: 0.2, color: sel ? 'primary.main' : alpha('#000', 0.3) }}
                            />
                          )}
                          {colDefs.map((col, ci) => (
                            <Typography key={col.key} sx={{
                              fontSize: '0.79rem',
                              overflow: 'hidden',
                              textOverflow: 'ellipsis',
                              whiteSpace: 'nowrap',
                              fontWeight: sel && ci === 1 ? 600 : 400,
                              color: sel ? 'primary.dark' : 'text.primary',
                            }}>
                              {ci === 0 ? (
                                <Box component="span" sx={{
                                  display: 'inline-block',
                                  px: 0.7, py: 0.1,
                                  borderRadius: 1,
                                  fontSize: '0.68rem',
                                  fontWeight: 700,
                                  background: alpha(theme.palette.primary.main, 0.1),
                                  color: 'primary.dark',
                                  fontFamily: 'monospace',
                                }}>
                                  {opt[col.key]}
                                </Box>
                              ) : col.badge ? (
                                <Box component="span" sx={{
                                  display: 'inline-block',
                                  px: 0.7, py: 0.1,
                                  borderRadius: 1,
                                  fontSize: '0.68rem',
                                  background: alpha('#9c27b0', 0.08),
                                  color: '#6a1b9a',
                                }}>
                                  {opt[col.key]}
                                </Box>
                              ) : (
                                opt[col.key]
                              )}
                            </Typography>
                          ))}
                        </Box>
                      );
                    })
                  )}
                </Box>

                {/* Footer */}
                <Box sx={{
                  px: 1.5, py: 0.8,
                  borderTop: `1px solid ${alpha(theme.palette.divider, 0.5)}`,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  background: alpha(theme.palette.primary.main, 0.03),
                }}>
                  <Typography sx={{ fontSize: '0.7rem', color: 'text.primary' }}>
                    {multiSelect && (value as SelectionItem[]).length > 0 ? (
                      <>
                        <b style={{ color: theme.palette.primary.main }}>
                          {(value as SelectionItem[]).length}
                        </b>{' '}
                        selected of {options.length}
                      </>
                    ) : (
                      `${options.length} available`
                    )}
                  </Typography>
                  <Stack direction="row" spacing={1}>
                    {multiSelect && (value as SelectionItem[]).length > 0 && (
                      <Button
                        size="small"
                        onClick={() => onChange([])}
                        sx={{ fontSize: '0.7rem', py: 0.2, textTransform: 'none', color: 'error.main' }}
                      >
                        Clear all
                      </Button>
                    )}
                    <Button
                      size="small"
                      variant="contained"
                      onClick={() => { setOpen(false); setSearch(''); }}
                      sx={{ fontSize: '0.7rem', py: 0.2, px: 1.5, textTransform: 'none', borderRadius: 1.5 }}
                    >
                      Done
                    </Button>
                  </Stack>
                </Box>
              </Paper>
            </Fade>
          )}
        </Popper>
      </Box>
    </ClickAwayListener>
  );
};