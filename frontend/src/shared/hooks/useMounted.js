// src/shared/hooks/useMounted.js
"use strict";

import { useEffect, useRef } from "react";

/**
 * useMounted
 * - Returns a ref that tells if component is still mounted
 * - Useful when manually managing async side effects
 *
 * Usage:
 * const mounted = useMounted();
 * async function load() { const res = await ...; if (!mounted.current) return; setState(...) }
 */

export default function useMounted() {
  const mounted = useRef(false);

  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);

  return mounted;
}
