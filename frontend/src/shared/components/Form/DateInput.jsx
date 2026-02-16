// src/shared/components/Form/DateInput.jsx
"use strict";

import React, { useMemo } from "react";
import { DatePicker } from "antd";
import dayjs from "dayjs";

/**
 * DateInput
 * - AntD DatePicker wrapper
 * - Supports:
 *   - value as ISO string or Dayjs (AntD uses Dayjs by default)
 *   - emits ISO string to the form (recommended for API payloads)
 *
 * Usage:
 * <DateInput />
 * <DateInput allowClear={false} />
 *
 * IMPORTANT:
 * AntD Form will store whatever this component emits.
 * We emit ISO string by default for backend compatibility.
 */

export default function DateInput({
  value,
  onChange,
  showTime = false,
  format,
  placeholder = "Select date",
  disabled,
  allowClear = true,
  style,
  minDate,
  maxDate,
}) {
  const dateValue = useMemo(() => {
    if (!value) return null;
    if (typeof value === "string") return dayjs(value);
    return value; // assume Dayjs
  }, [value]);

  const disabledDate = useMemo(() => {
    if (!minDate && !maxDate) return undefined;

    const min = minDate ? dayjs(minDate) : null;
    const max = maxDate ? dayjs(maxDate) : null;

    return (current) => {
      if (!current) return false;
      if (min && current.isBefore(min, "day")) return true;
      if (max && current.isAfter(max, "day")) return true;
      return false;
    };
  }, [minDate, maxDate]);

  return (
    <DatePicker
      style={{ width: "100%", ...style }}
      value={dateValue}
      showTime={showTime}
      format={format || (showTime ? "YYYY-MM-DD HH:mm" : "YYYY-MM-DD")}
      placeholder={placeholder}
      disabled={disabled}
      allowClear={allowClear}
      disabledDate={disabledDate}
      onChange={(d) => {
        // emit ISO string (or null)
        const iso = d ? d.toISOString() : null;
        onChange?.(iso, d);
      }}
    />
  );
}
