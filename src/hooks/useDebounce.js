import { useEffect, useState } from 'react';

/**
 * Custom hook that debounces a changing value by `delay` ms.
 * Automatically clears the previous pending timer on every update.
 */
export function useDebounce(value, delay = 450) {
  const [debouncedValue, setDebouncedValue] = useState(value);
  const [isPending, setIsPending] = useState(false);

  useEffect(() => {
    if (value === debouncedValue) {
      setIsPending(false);
      return undefined;
    }

    setIsPending(true);
    const timerId = setTimeout(() => {
      setDebouncedValue(value);
      setIsPending(false);
    }, delay);

    // Cleanup cancels the previous timer before scheduling a new one
    return () => {
      clearTimeout(timerId);
    };
  }, [value, delay, debouncedValue]);

  return { debouncedValue, isPending };
}
