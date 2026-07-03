import * as React from "react";

export interface UseAsyncResourceResult<T> {
  data: T;
  error: string | null;
  loading: boolean;
  reset: () => void;
  run: (loader: () => Promise<T>) => Promise<T | undefined>;
  setData: React.Dispatch<React.SetStateAction<T>>;
  setError: React.Dispatch<React.SetStateAction<string | null>>;
}

/**
 * Shared async state helper for loading, retrying, and error handling.
 */
export function useAsyncResource<T>(initialData: T): UseAsyncResourceResult<T> {
  const [data, setData] = React.useState<T>(initialData);
  const [error, setError] = React.useState<string | null>(null);
  const [loading, setLoading] = React.useState(false);
  const requestIdRef = React.useRef(0);

  const reset = React.useCallback(() => {
    requestIdRef.current += 1;
    setData(initialData);
    setError(null);
    setLoading(false);
  }, [initialData]);

  const run = React.useCallback(
    async (loader: () => Promise<T>) => {
      const requestId = ++requestIdRef.current;

      setLoading(true);
      setError(null);

      try {
        const nextData = await loader();

        if (requestId !== requestIdRef.current) {
          return undefined;
        }

        setData(nextData);
        return nextData;
      } catch (cause) {
        if (requestId === requestIdRef.current) {
          setError(cause instanceof Error ? cause.message : "An unexpected error occurred");
        }

        return undefined;
      } finally {
        if (requestId === requestIdRef.current) {
          setLoading(false);
        }
      }
    },
    [],
  );

  return {
    data,
    error,
    loading,
    reset,
    run,
    setData,
    setError,
  };
}
