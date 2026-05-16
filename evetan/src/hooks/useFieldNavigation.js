// hooks/useEnhancedFieldNavigation.js
import { useRef } from 'react';

export const useFieldNavigation = (fieldCount) => {
  const fieldRefs = useRef([]);
  const fieldTypes = useRef([]); // 'textfield' or 'autocomplete'

  const focusNextField = (currentIndex) => {
    let nextIndex = currentIndex + 1;
    
    // Find next enabled field
    while (nextIndex < fieldCount && (!fieldRefs.current[nextIndex] || fieldRefs.current[nextIndex].disabled)) {
      nextIndex++;
    }
    
    if (fieldRefs.current[nextIndex]) {
      if (fieldTypes.current[nextIndex] === 'autocomplete') {
        // For autocomplete, focus the inner input
        const input = fieldRefs.current[nextIndex].querySelector('input');
        if (input) input.focus();
      } else {
        fieldRefs.current[nextIndex].focus();
      }
    }
  };

  const handleKeyPress = (index, e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      focusNextField(index);
    }
  };

  const registerTextField = (index) => ({
    inputRef: (el) => {
      if (el && !fieldRefs.current.includes(el)) {
        fieldRefs.current[index] = el;
        fieldTypes.current[index] = 'textfield';
      }
    },
    onKeyDown: (e) => handleKeyPress(index, e)
  });

  const registerAutocomplete = (index) => ({
    ref: (el) => {
      if (el && !fieldRefs.current.includes(el)) {
        fieldRefs.current[index] = el;
        fieldTypes.current[index] = 'autocomplete';
      }
    },
    onKeyDown: (e) => handleKeyPress(index, e)
  });

  return { registerTextField, registerAutocomplete };
};