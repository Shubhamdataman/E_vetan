import { useState, useRef, useCallback } from 'react';
import {
  Autocomplete,
  TextField,
  CircularProgress,
  Box,
  Typography,
} from '@mui/material';

interface PagingHookResult<T> {
  options: T[];
  loading: boolean;
  hasMore: boolean;
  handleSearch: (value: string) => void;
  loadMore: () => void;
}

interface DmPagingHelpProps<T extends Record<string, any>> {
  label?: string;
  value: T | null;
  onChange: (
    event: React.SyntheticEvent,
    value: T | null
  ) => void;
  hook: PagingHookResult<T>;
  labelField?: keyof T;
  placeholder?: string;
  required?: boolean;
  error?: boolean;
  onBlur?: () => void;
  disabled?: boolean;
}

function DmPagingHelp<T extends Record<string, any>>({
  label,
  value,
  onChange,
  hook,
  labelField = 'name' as keyof T,
  placeholder = 'Search...',
  required = false,
  error = false,
  onBlur,
  disabled = false,
  ...props
}: DmPagingHelpProps<T>) {
  const { options, loading, hasMore, handleSearch, loadMore } = hook;

  const [open, setOpen] = useState<boolean>(false);
  const [inputValue, setInputValue] = useState<string>('');
  const listboxRef = useRef<HTMLUListElement | null>(null);

  const handleInputChange = useCallback(
    (_: React.SyntheticEvent, newValue: string) => {
      setInputValue(newValue);
      handleSearch(newValue);
    },
    [handleSearch]
  );

  const handleScroll = () => {
    const node = listboxRef.current;
    if (!node) return;

    if (
      node.scrollTop + node.clientHeight >=
        node.scrollHeight - 50 &&
      hasMore &&
      !loading
    ) {
      loadMore();
    }
  };

  return (
    <Autocomplete
      {...props}
      size="small"
      fullWidth
      open={open}
      onOpen={() => setOpen(true)}
      onClose={() => setOpen(false)}
      inputValue={inputValue}
      onInputChange={handleInputChange}
      onBlur={onBlur}
      options={options}
      value={value}
      onChange={onChange}
      getOptionLabel={(option) =>
        String(option?.[labelField] ?? '')
      }
      loading={loading}
      disabled={disabled}
      filterOptions={(x) => x} // disable client filtering
      slotProps={{
        listbox: {
          ref: listboxRef,
          onScroll: handleScroll,
          style: { maxHeight: 200, overflow: 'auto' },
        },
      }}
      renderInput={(params) => (
        <TextField
          {...params}
          placeholder={placeholder}
          label={label}
          required={required}
          error={error}
          InputProps={{
            ...params.InputProps,
            endAdornment: (
              <>
                {loading && (
                  <CircularProgress size={20} />
                )}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      renderOption={(props, option) => (
        <Box
          component="li"
          {...props}
          sx={{ p: 1, borderBottom: '1px solid #eee' }}
        >
          <Typography>
            {String(option[labelField])}
          </Typography>
        </Box>
      )}
    />
  );
}

export default DmPagingHelp;
