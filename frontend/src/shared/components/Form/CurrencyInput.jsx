// src/shared/components/Form/CurrencyInput.jsx
"use strict";

import React, { useMemo } from "react";
import { InputNumber } from "antd";

/**
 * CurrencyInput
 * - AntD Form compatible (forwards `value` and `onChange`)
 * - Uses AntD InputNumber with consistent formatting
 * - Stores numeric value (number | null) in Form
 *
 * Usage:
 * <CurrencyInput currency="₹" min={0} precision={0} />
 */

function toNumber(v) {
  if (v === "" || v == null) return null;
  const n = Number(v);
  return Number.isFinite(n) ? n : null;
}

export default function CurrencyInput({
  value, // ✅ injected by Form.Item
  onChange, // ✅ injected by Form.Item
  currency = "",
  precision = 2,
  min,
  max,
  step = 1,
  placeholder,
  style,
  disabled,
  ...rest
}) {
  const formatter = useMemo(() => {
    return (val) => {
      if (val == null || val === "") return "";
      const s = String(val);
      const num = Number(s.replace(/,/g, ""));
      if (!Number.isFinite(num)) return s;

      const formatted = num.toLocaleString(undefined, {
        minimumFractionDigits: 0,
        maximumFractionDigits: precision,
      });

      return currency ? `${currency} ${formatted}` : formatted;
    };
  }, [currency, precision]);

  const parser = useMemo(() => {
    return (val) => {
      if (val == null) return null;
      const s = String(val);
      const cleaned = s
        .replace(currency, "")
        .replace(/[^\d.-]/g, "")
        .trim();
      return toNumber(cleaned);
    };
  }, [currency]);

  return (
    <InputNumber
      value={value ?? null}
      onChange={(v) => onChange?.(v)}
      style={{ width: "100%", ...style }}
      min={min}
      max={max}
      step={step}
      precision={precision}
      formatter={formatter}
      parser={parser}
      placeholder={placeholder}
      disabled={disabled}
      {...rest}
    />
  );
}
