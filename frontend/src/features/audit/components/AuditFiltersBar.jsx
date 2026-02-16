// src/features/audit/components/AuditFiltersBar.jsx
"use strict";

import React from "react";
import { DatePicker, Input, Select, Space } from "antd";
import dayjs from "dayjs";

/**
 * AuditFiltersBar
 * Query: entityType, entityId, action, performedBy, requestId, from, to, sortOrder
 */

export default function AuditFiltersBar({ value, onChange }) {
  return (
    <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
      <Select
        allowClear
        placeholder="Entity Type"
        style={{ width: 180 }}
        value={value.entityType}
        onChange={(v) => onChange({ ...value, entityType: v })}
        options={[
          { value: "USER", label: "USER" },
          { value: "POLICY", label: "POLICY" },
          { value: "CLAIM", label: "CLAIM" },
          { value: "REINSURER", label: "REINSURER" },
          { value: "TREATY", label: "TREATY" },
          { value: "REINSURANCE", label: "REINSURANCE" },
          { value: "SYSTEM", label: "SYSTEM" },
        ]}
      />

      <Input
        allowClear
        placeholder="Entity ID"
        style={{ width: 200 }}
        value={value.entityId}
        onChange={(e) =>
          onChange({ ...value, entityId: e.target.value || undefined })
        }
      />

      <Input
        allowClear
        placeholder="Action"
        style={{ width: 180 }}
        value={value.action}
        onChange={(e) =>
          onChange({ ...value, action: e.target.value || undefined })
        }
      />

      <Input
        allowClear
        placeholder="Performed By"
        style={{ width: 180 }}
        value={value.performedBy}
        onChange={(e) =>
          onChange({ ...value, performedBy: e.target.value || undefined })
        }
      />

      <Input
        allowClear
        placeholder="Request ID"
        style={{ width: 220 }}
        value={value.requestId}
        onChange={(e) =>
          onChange({ ...value, requestId: e.target.value || undefined })
        }
      />

      <DatePicker
        allowClear
        placeholder="From"
        style={{ width: 160 }}
        value={value.from ? dayjs(value.from) : null}
        onChange={(d) => onChange({ ...value, from: d ? d.toDate() : null })}
      />

      <DatePicker
        allowClear
        placeholder="To"
        style={{ width: 160 }}
        value={value.to ? dayjs(value.to) : null}
        onChange={(d) => onChange({ ...value, to: d ? d.toDate() : null })}
      />

      <Space>
        <Select
          placeholder="Sort"
          style={{ width: 130 }}
          value={value.sortOrder}
          onChange={(v) => onChange({ ...value, sortOrder: v })}
          options={[
            { value: "desc", label: "Newest" },
            { value: "asc", label: "Oldest" },
          ]}
        />
      </Space>
    </div>
  );
}
