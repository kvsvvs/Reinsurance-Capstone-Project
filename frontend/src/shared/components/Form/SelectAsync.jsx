// src/shared/components/Form/SelectAsync.jsx
"use strict";

import React, { useEffect, useMemo, useRef, useState } from "react";
import { Select, Spin } from "antd";

/**
 * SelectAsync
 * - Enterprise async select (search + server fetch)
 * - Debounced search (internal)
 * - Supports initial fetch (e.g., first page)
 * - Exposes consistent option shape: { label, value, meta? }
 *
 * Props:
 * - loadOptions: async ({ q }) => [{ label, value, ... }]
 * - debounceMs: number
 * - allowClear, placeholder, mode, disabled
 *
 * Usage:
 * <SelectAsync
 *   placeholder="Select reinsurer"
 *   loadOptions={async ({ q }) => (await reinsurersService.list({ q, page:1, limit:20 })).data.items.map(...)}
 * />
 */

function useDebouncedValue(value, delay) {
  const [debounced, setDebounced] = useState(value);
  useEffect(() => {
    const t = setTimeout(() => setDebounced(value), delay);
    return () => clearTimeout(t);
  }, [value, delay]);
  return debounced;
}

export default function SelectAsync({
  value,
  onChange,
  loadOptions,
  debounceMs = 250,
  placeholder = "Select…",
  allowClear = true,
  disabled = false,
  mode,
  style,
  optionFilterProp = "label",
  initialQuery = "",
  defaultOptions = true,
  notFoundContent = "No options",
}) {
  const [q, setQ] = useState(initialQuery);
  const debouncedQ = useDebouncedValue(q, debounceMs);

  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);

  const lastRequestId = useRef(0);

  const fetchOptions = useMemo(() => {
    if (typeof loadOptions !== "function") return null;

    return async (query) => {
      const requestId = ++lastRequestId.current;
      setLoading(true);
      try {
        const list = await loadOptions({ q: query });
        if (requestId !== lastRequestId.current) return; // stale
        setOptions(Array.isArray(list) ? list : []);
      } finally {
        if (requestId === lastRequestId.current) setLoading(false);
      }
    };
  }, [loadOptions]);

  useEffect(() => {
    if (!fetchOptions) return;

    // initial fetch behavior
    if (defaultOptions) {
      fetchOptions(debouncedQ || "");
    }
  }, [fetchOptions, debouncedQ, defaultOptions]);

  return (
    <Select
      showSearch
      value={value}
      mode={mode}
      style={{ width: "100%", ...style }}
      placeholder={placeholder}
      allowClear={allowClear}
      disabled={disabled}
      options={options}
      filterOption={false} // server-side search
      optionFilterProp={optionFilterProp}
      notFoundContent={loading ? <Spin size="small" /> : notFoundContent}
      onSearch={(next) => setQ(next)}
      onChange={(val, option) => onChange?.(val, option)}
      onDropdownVisibleChange={(open) => {
        // fetch latest when opened if options empty (good UX)
        if (open && fetchOptions && options.length === 0) {
          fetchOptions(debouncedQ || "");
        }
      }}
      dropdownRender={(menu) => (
        <div>
          {loading ? (
            <div
              style={{
                padding: 8,
                display: "flex",
                gap: 8,
                alignItems: "center",
              }}
            >
              <Spin size="small" />
              <span style={{ opacity: 0.75 }}>Loading…</span>
            </div>
          ) : null}
          {menu}
        </div>
      )}
    />
  );
}
