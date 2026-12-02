import { QueryClient } from '@tanstack/react-query';

/** Same freshness as the web app: 60 s fresh, 5 min kept after the last screen stops using it. */
export const queryClient = new QueryClient({
  defaultOptions: {
    queries: { staleTime: 60_000, gcTime: 5 * 60_000, retry: 1 },
  },
});
