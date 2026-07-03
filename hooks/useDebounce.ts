import * as React from "react";

/**
 * Returns a debounced version of the provided value.
 *
 * Use this hook to delay side effects such as search queries until input has
 * stopped changing for the specified duration.
 */
export function useDebounce<T>(value: T, delay = 300): T {
  const [debouncedValue, setDebouncedValue] = React.useState<T>(value);

  React.useEffect(() => {
    const timerId = window.setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => {
      window.clearTimeout(timerId);
    };
  }, [delay, value]);

  return debouncedValue;
}