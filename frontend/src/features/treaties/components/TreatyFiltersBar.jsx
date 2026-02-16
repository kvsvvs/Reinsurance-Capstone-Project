// src/features/treaties/components/TreatyFiltersBar.jsx
"use strict";

import React, { useMemo } from "react";
import { DatePicker, Select } from "antd";
import dayjs from "dayjs";

/**
 * TreatyFiltersBar
 * Filters required:
 * - type, LOB, reinsurer, active/expired, asOf date
 *
 * Note: Reinsurer async lookup is not wired to keep scope clean.
 * You can swap reinsurerId Select with SelectAsync later.
 */

export default function TreatyFiltersBar({ value, onChange }) {
  const treatyTypes = useMemo(
    () => [
      { value: "QUOTA_SHARE", label: "QUOTA_SHARE" },
      { value: "SURPLUS", label: "SURPLUS" },
      { value: "XOL", label: "XOL" },
    ],
    [],
  );

  const statusOptions = useMemo(
    () => [
      { value: "ACTIVE", label: "ACTIVE" },
      { value: "EXPIRED", label: "EXPIRED" },
      { value: "DRAFT", label: "DRAFT" },
    ],
    [],
  );

  const lobOptions = useMemo(
    () => [
      { value: "PROPERTY", label: "PROPERTY" },
      { value: "MARINE", label: "MARINE" },
      { value: "MOTOR", label: "MOTOR" },
      { value: "HEALTH", label: "HEALTH" },
      { value: "LIABILITY", label: "LIABILITY" },
      { value: "ENGINEERING", label: "ENGINEERING" },
    ],
    [],
  );

  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
      <Select
        allowClear
        placeholder="Status"
        style={{ width: 160 }}
        value={value.status}
        onChange={(v) => onChange({ ...value, status: v })}
        options={statusOptions}
      />

      <Select
        allowClear
        placeholder="Treaty Type"
        style={{ width: 180 }}
        value={value.treatyType}
        onChange={(v) => onChange({ ...value, treatyType: v })}
        options={treatyTypes}
      />

      <Select
        allowClear
        placeholder="LOB"
        style={{ width: 160 }}
        value={value.lob}
        onChange={(v) => onChange({ ...value, lob: v })}
        options={lobOptions}
      />

      <Select
        allowClear
        placeholder="Reinsurer ID"
        style={{ width: 200 }}
        value={value.reinsurerId}
        onChange={(v) => onChange({ ...value, reinsurerId: v })}
        options={[]}
      />

      <DatePicker
        allowClear
        placeholder="As Of"
        style={{ width: 160 }}
        value={value.asOf ? dayjs(value.asOf) : null}
        onChange={(d) =>
          onChange({ ...value, asOf: d ? d.toISOString() : undefined })
        }
      />
    </div>
  );
}
