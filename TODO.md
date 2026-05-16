# Bank Account Detail Field Update Issue Fix

## Completed Tasks

- [x] Modified useEffect to only trigger on mode changes (EDIT/ADD), preventing resets on every bankData update
- [x] Updated moveRec function to set formData directly after dispatching setBankData for proper record loading
- [x] Verified that DmMultiHelp updates both accountHolderName and accountCode simultaneously, avoiding partial resets

## Issue Summary

The problem was that the useEffect was triggering on every bankData change, resetting formData with sanitized data from Redux. Since Redux initially has null values for unset fields, updating one field would leave others as null, causing them to appear empty after sanitization.

## Solution

- Changed useEffect dependency from [bankData, mode] to [mode] to only sync formData when entering EDIT/ADD modes
- Added direct formData update in moveRec to ensure proper loading when selecting records
- This prevents unintended resets during field updates while maintaining correct data loading behavior

## Testing

- Fields other than DmMultihelp should now retain their values when updated
- DmMultiHelp continues to work as before, updating both related fields
- Record selection and mode changes work correctly
