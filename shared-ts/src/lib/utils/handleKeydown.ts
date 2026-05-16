export const handleKeyDown = (
  event: React.KeyboardEvent,
  maxLength: number
) => {
  const allowedKeys = ['Backspace', 'Delete', 'ArrowLeft', 'ArrowRight', 'Tab'];

  if (allowedKeys.includes(event.key)) return;

  if (!/^[0-9]$/.test(event.key)) {
    event.preventDefault();
    return;
  }

  const target = event.target as HTMLInputElement | null;

  if (target && target.value.length >= maxLength) {
    event.preventDefault();
  }
};
