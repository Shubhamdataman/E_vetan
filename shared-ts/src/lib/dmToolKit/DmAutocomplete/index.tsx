import {
  Autocomplete,
  AutocompleteProps,
  TextField,
  TextFieldProps,
} from '@mui/material';

type DmAutocompleteProps<
  T,
  Multiple extends boolean | undefined = false,
  DisableClearable extends boolean | undefined = false,
  FreeSolo extends boolean | undefined = false
> = {
  textFieldProps?: TextFieldProps;
} & Omit<
  AutocompleteProps<T, Multiple, DisableClearable, FreeSolo>,
  'renderInput'
>;

function DmAutocomplete<
  T,
  Multiple extends boolean | undefined = false,
  DisableClearable extends boolean | undefined = false,
  FreeSolo extends boolean | undefined = false
>({
  sx,
  textFieldProps,
  ...rest
}: DmAutocompleteProps<T, Multiple, DisableClearable, FreeSolo>) {
  return (
    <Autocomplete
      {...rest}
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
      renderInput={(params) => (
        <TextField
          {...params}
          {...textFieldProps}
        />
      )}
    />
  );
}

export default DmAutocomplete;
