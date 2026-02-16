// src/features/admin/pages/AdminHomePage.jsx
"use strict";

import React from "react";
import { Card, Col, Row, Typography } from "antd";
import usePermissions from "../../../shared/hooks/usePermissions";
import { PERMISSIONS } from "../../../shared/constants/permissions";

/**
 * AdminHomePage
 * Simple launchpad to admin tools.
 */

export default function AdminHomePage() {
  const perms = usePermissions();

  const items = [
    {
      title: "Threshold Configuration",
      href: "/admin/thresholds",
      allowed: perms.can(PERMISSIONS.ADMIN_THRESHOLD_CONFIG),
      description:
        "Configure domain thresholds for underwriting / fraud / limits.",
    },
    {
      title: "Treaty Configuration",
      href: "/admin/treaty-configuration",
      allowed: perms.can(PERMISSIONS.ADMIN_TREATY_CONFIG),
      description: "Manage treaty configuration profiles and defaults.",
    },
  ].filter((x) => x.allowed);

  return (
    <div style={{ display: "grid", gap: 12 }}>
      <Card style={{ borderRadius: 12 }}>
        <Typography.Title level={4} style={{ margin: 0 }}>
          Admin
        </Typography.Title>
        <Typography.Text type="secondary">
          Configuration and governance tools.
        </Typography.Text>
      </Card>

      <Row gutter={[12, 12]}>
        {items.map((it) => (
          <Col xs={24} md={12} key={it.href}>
            <Card
              style={{ borderRadius: 12, cursor: "pointer" }}
              hoverable
              onClick={() => window.location.assign(it.href)}
              title={it.title}
            >
              <Typography.Text type="secondary">
                {it.description}
              </Typography.Text>
            </Card>
          </Col>
        ))}
      </Row>

      {items.length === 0 ? (
        <Card style={{ borderRadius: 12 }}>
          <Typography.Text type="secondary">
            No admin tools available for your permissions.
          </Typography.Text>
        </Card>
      ) : null}
    </div>
  );
}
