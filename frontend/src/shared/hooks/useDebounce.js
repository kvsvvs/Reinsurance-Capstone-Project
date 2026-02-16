// src/shared/hooks/useDebounce.js
"use strict";

import { useEffect, useState } from "react";

/**
 * useDebounce
 * - Debounce any value
 *
 * Usage:
 * const debouncedQ = useDebounce(q, 300)
 * useQuery(['users', debouncedQ], ...)
 */

export default function useDebounce(value, delayMs = 250) {
  const [debounced, setDebounced] = useState(value);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delayMs);
    return () => clearTimeout(t);
  }, [value, delayMs]);

  return debounced;
}
