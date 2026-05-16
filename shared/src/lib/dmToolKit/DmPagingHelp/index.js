import { useState, useRef, useCallback, useEffect } from 'react';
import {
  Autocomplete,
  TextField,
  CircularProgress,
  Box,
  Typography,
} from '@mui/material';

const DmPagingHelp = ({
  label,
  value,
  onChange,
  hook,
  labelField = 'name',
  placeholder = 'Search...',
  required = false,
  error = false,
  onBlur,
  disabled = false,
  ...props
}) => {
  const { options, loading, hasMore, handleSearch, loadMore } = hook;

  // useEffect(() => {
  //   // Initial load
  //   // console.log('options', options);
  // }, [options]);
  const [open, setOpen] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const listboxRef = useRef(null);

  const handleInputChange = useCallback(
    (e, newValue) => {
      setInputValue(newValue);
      handleSearch(newValue);
    },
    [handleSearch]
  );

  const handleScroll = () => {
    const node = listboxRef.current;
    if (!node) return;

    if (
      node.scrollTop + node.clientHeight >= node.scrollHeight - 50 &&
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
      getOptionLabel={(o) => o[labelField] || ''}
      loading={loading}
      disabled={disabled}
      filterOptions={(x) => x}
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
                {loading && <CircularProgress size={20} />}
                {params.InputProps.endAdornment}
              </>
            ),
          }}
        />
      )}
      renderOption={(props, option) => (
        <Box {...props} sx={{ p: 1, borderBottom: '1px solid #eee' }}>
          <Typography>{option[labelField]}</Typography>
        </Box>
      )}
    />
  );
};

export default DmPagingHelp;
