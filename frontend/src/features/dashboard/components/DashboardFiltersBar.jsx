// src/features/dashboard/components/DashboardFiltersBar.jsx
"use strict";

import React from "react";
import { DatePicker, InputNumber, Select, Space, Typography } from "antd";
import dayjs from "dayjs";

/**
 * DashboardFiltersBar
 * - status, asOf
 * - claims ratio: from/to OR asOf
 * - loss ratio trend: months/end
 */

export default function DashboardFiltersBar({ value, onChange }) {
  return (
    <div
      style={{
        display: "flex",
        justifyContent: "space-between",
        gap: 10,
        flexWrap: "wrap",
      }}
    >
      <Space wrap>
        <Select
          placeholder="Status"
          style={{ width: 160 }}
          value={value.status}
          onChange={(v) => onChange({ ...value, status: v })}
          options={[
            { value: "ACTIVE", label: "ACTIVE" },
            { value: "INACTIVE", label: "INACTIVE" },
            { value: "DRAFT", label: "DRAFT" },
            { value: "APPROVED", label: "APPROVED" },
          ]}
        />

        <DatePicker
          allowClear
          placeholder="As Of"
          style={{ width: 160 }}
          value={value.asOf ? dayjs(value.asOf) : null}
          onChange={(d) => onChange({ ...value, asOf: d ? d.toDate() : null })}
        />

        <DatePicker
          allowClear
          placeholder="Claims From"
          style={{ width: 160 }}
          value={value.from ? dayjs(value.from) : null}
          onChange={(d) => onChange({ ...value, from: d ? d.toDate() : null })}
        />

        <DatePicker
          allowClear
          placeholder="Claims To"
          style={{ width: 160 }}
          value={value.to ? dayjs(value.to) : null}
          onChange={(d) => onChange({ ...value, to: d ? d.toDate() : null })}
        />
      </Space>

      <Space wrap>
        <Typography.Text type="secondary">Trend</Typography.Text>
        <InputNumber
          min={1}
          max={36}
          value={value.months}
          onChange={(v) => onChange({ ...value, months: v || 6 })}
          style={{ width: 120 }}
          addonBefore="Months"
        />
        <DatePicker
          allowClear
          placeholder="Trend End"
          style={{ width: 160 }}
          value={value.end ? dayjs(value.end) : null}
          onChange={(d) => onChange({ ...value, end: d ? d.toDate() : null })}
        />
      </Space>
    </div>
  );
}
