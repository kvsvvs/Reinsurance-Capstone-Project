// src/features/audit/components/AuditLogDrawer.jsx
"use strict";

import React, { useMemo } from "react";
import { Drawer, Descriptions, Divider, Tag, Typography } from "antd";
import { formatDateTime } from "../../../shared/utils/dates";
import {
  diffObjects,
  prettyJson,
} from "../../../shared/components/ErrorState/errorState.utils";

/**
 * AuditLogDrawer
 * - Shows oldValue/newValue diff in a compliance-grade way
 * - Expects: oldValue/newValue or changes.{oldValue,newValue}
 */

function JsonBlock({ title, value }) {
  if (value == null)
    return <Typography.Text type="secondary">—</Typography.Text>;
  return (
    <div style={{ display: "grid", gap: 6 }}>
      <Typography.Text strong>{title}</Typography.Text>
      <pre
        style={{
          margin: 0,
          padding: 12,
          borderRadius: 10,
          background: "rgba(0,0,0,0.04)",
          overflow: "auto",
          fontSize: 12,
          lineHeight: 1.4,
        }}
      >
        {prettyJson(value)}
      </pre>
    </div>
  );
}

export default function AuditLogDrawer({ open, onClose, record }) {
  const model = useMemo(() => {
    const r = record || {};
    const oldValue = r.oldValue ?? r.changes?.oldValue ?? r.before ?? null;
    const newValue = r.newValue ?? r.changes?.newValue ?? r.after ?? null;
    return {
      ...r,
      oldValue,
      newValue,
    };
  }, [record]);

  const diffs = useMemo(
    () => diffObjects(model.oldValue, model.newValue),
    [model.oldValue, model.newValue],
  );

  return (
    <Drawer
      open={open}
      onClose={onClose}
      width={820}
      title="Audit Log Detail"
      destroyOnClose
    >
      {!record ? (
        <Typography.Text type="secondary">No record selected.</Typography.Text>
      ) : null}

      {record ? (
        <>
          <Descriptions size="small" bordered column={2}>
            <Descriptions.Item label="Time">
              {formatDateTime(model.createdAt)}
            </Descriptions.Item>
            <Descriptions.Item label="Request ID">
              {model.requestId ? <code>{String(model.requestId)}</code> : "—"}
            </Descriptions.Item>
            <Descriptions.Item label="Entity Type">
              <Tag style={{ borderRadius: 999, fontWeight: 700 }}>
                {String(model.entityType || "—")}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Entity ID">
              {String(model.entityId || "—")}
            </Descriptions.Item>
            <Descriptions.Item label="Action">
              <Tag
                color="geekblue"
                style={{ borderRadius: 999, fontWeight: 700 }}
              >
                {String(model.action || "—")}
              </Tag>
            </Descriptions.Item>
            <Descriptions.Item label="Performed By">
              {String(model.performedBy || "—")}
            </Descriptions.Item>
          </Descriptions>

          <Divider />

          <Typography.Title level={5} style={{ marginTop: 0 }}>
            Changes
          </Typography.Title>

          {diffs.length === 0 ? (
            <Typography.Text type="secondary">
              No diff available (or values are identical).
            </Typography.Text>
          ) : (
            <div style={{ display: "grid", gap: 8 }}>
              {diffs.slice(0, 80).map((d, idx) => (
                <div
                  key={idx}
                  style={{
                    display: "grid",
                    gridTemplateColumns: "220px 1fr 1fr",
                    gap: 10,
                    alignItems: "start",
                    padding: 10,
                    border: "1px solid rgba(0,0,0,0.06)",
                    borderRadius: 10,
                  }}
                >
                  <Typography.Text strong>{d.path}</Typography.Text>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      Old
                    </Typography.Text>
                    <pre
                      style={{
                        margin: 0,
                        fontSize: 12,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {String(d.oldValue)}
                    </pre>
                  </div>
                  <div>
                    <Typography.Text type="secondary" style={{ fontSize: 12 }}>
                      New
                    </Typography.Text>
                    <pre
                      style={{
                        margin: 0,
                        fontSize: 12,
                        whiteSpace: "pre-wrap",
                      }}
                    >
                      {String(d.newValue)}
                    </pre>
                  </div>
                </div>
              ))}
              {diffs.length > 80 ? (
                <Typography.Text type="secondary">
                  Showing first 80 changes.
                </Typography.Text>
              ) : null}
            </div>
          )}

          <Divider />

          <div
            style={{ display: "grid", gap: 12, gridTemplateColumns: "1fr 1fr" }}
          >
            <JsonBlock title="Old Value" value={model.oldValue} />
            <JsonBlock title="New Value" value={model.newValue} />
          </div>
        </>
      ) : null}
    </Drawer>
  );
}
