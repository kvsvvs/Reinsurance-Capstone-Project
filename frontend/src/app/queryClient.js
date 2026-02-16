// src/app/queryClient.js
"use strict";

import { QueryClient } from "@tanstack/react-query";

/**
 * queryClient
 * - Central React Query config for enterprise UX:
 *   - retries for transient failures
 *   - sane stale times to reduce chatter
 */

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: (failureCount, error) => {
        // Do not retry auth errors
        const status = error?.response?.status;
        if (status === 401 || status === 403) return false;
        return failureCount < 2;
      },
      refetchOnWindowFocus: false,
      staleTime: 20_000,
      gcTime: 5 * 60_000,
    },
    mutations: {
      retry: false,
    },
  },
});

export default queryClient;
