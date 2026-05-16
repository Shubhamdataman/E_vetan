import { Autocomplete } from '@mui/material';

const DmAutocomplete = ({
  size,
  options,
  getOptionLabel,
  value,
  onChange,
  renderInput,
  renderOption,
  filterOptions,
  required,
  onOpen,
  sx,
  disabled,
}) => {
  return (
    <Autocomplete
      size={size}
      onOpen={onOpen}
      sx={{
        '& .MuiOutlinedInput-root': {
          borderRadius: 2,
          transition: 'all 0.2s ease-in-out',
          '&:hover .MuiOutlinedInput-notchedOutline': {
            borderColor: 'text.fourth',
          },
          '&.Mui-focused .MuiOutlinedInput-notchedOutline': {
            borderColor: 'text.fourth',
          },
          '&.Mui-disabled': {
            backgroundColor: 'background.default',
            borderColor: '#999',
          },
        },
        '& .MuiInputLabel-root': {
          fontSize: 14,
          color: 'text.fourth',
          '&.Mui-focused': {
            color: 'text.fourth',
          },
          '&.Mui-disabled': {
            color: 'text.disabled',
          },
        },
        ...sx,
      }}
      options={options}
      getOptionLabel={getOptionLabel}
      value={value}
      onChange={onChange}
      renderInput={renderInput}
      renderOption={renderOption}
      filterOptions={filterOptions}
      required={required}
      disabled={disabled}
    />
  );
};

export default DmAutocomplete;
