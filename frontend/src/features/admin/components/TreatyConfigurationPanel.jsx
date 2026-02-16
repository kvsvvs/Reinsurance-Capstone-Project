// src/features/admin/components/TreatyConfigurationPanel.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Divider, Input, List, Space, Tag, Typography } from "antd";
import { toast } from "../../../shared/components/Feedback/toast";
import useAdminConfig from "../hooks/useAdminConfig";

/**
 * TreatyConfigurationPanel
 * - Demo panel (backend endpoints not provided).
 * - Stores in-memory list as placeholder for "profiles".
 */

export default function TreatyConfigurationPanel() {
  const admin = useAdminConfig();

  const [name, setName] = useState("");
  const [profiles, setProfiles] = useState(() => [
    { id: "DEFAULT", name: "Default Profile", status: "ACTIVE" },
  ]);

  const canSave = useMemo(() => name.trim().length >= 3, [name]);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Typography.Text type="secondary">
        Demo panel. Replace with real treaty config endpoints when backend
        contract is available.
      </Typography.Text>

      <Space wrap>
        <Input
          placeholder="New profile name (min 3 chars)"
          value={name}
          onChange={(e) => setName(e.target.value)}
          style={{ width: 320 }}
        />
        <Button
          type="primary"
          disabled={!canSave || admin.isSaving}
          loading={admin.isSaving}
          onClick={async () => {
            await admin.saveTreatyProfiles({ name });
            setProfiles((p) => [
              ...p,
              { id: `P${p.length + 1}`, name: name.trim(), status: "ACTIVE" },
            ]);
            setName("");
            toast.success("Profile saved (demo)");
          }}
        >
          Add Profile
        </Button>
      </Space>

      <Divider style={{ margin: "6px 0" }} />

      <List
        bordered
        dataSource={profiles}
        renderItem={(p) => (
          <List.Item
            actions={[
              <a
                key="toggle"
                onClick={() =>
                  setProfiles((prev) =>
                    prev.map((x) =>
                      x.id === p.id
                        ? {
                            ...x,
                            status:
                              x.status === "ACTIVE" ? "INACTIVE" : "ACTIVE",
                          }
                        : x,
                    ),
                  )
                }
              >
                Toggle
              </a>,
            ]}
          >
            <List.Item.Meta
              title={
                <div
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "center",
                    flexWrap: "wrap",
                  }}
                >
                  <Typography.Text strong>{p.name}</Typography.Text>
                  <Tag
                    color={p.status === "ACTIVE" ? "green" : "default"}
                    style={{ borderRadius: 999, fontWeight: 700 }}
                  >
                    {p.status}
                  </Tag>
                </div>
              }
              description={
                <Typography.Text type="secondary">ID: {p.id}</Typography.Text>
              }
            />
          </List.Item>
        )}
      />
    </div>
  );
}
