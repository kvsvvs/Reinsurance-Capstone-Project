// src/features/auth/pages/LoginPage.jsx
"use strict";

import React from "react";
import { Card, Row, Col, Typography } from "antd";
import LoginForm from "../components/LoginForm";
import AuthBrandPanel from "../components/AuthBrandPanel";

/**
 * LoginPage
 * - Enterprise login layout (brand panel + form card)
 * - Uses AuthProvider via useLogin hook inside LoginForm
 * - Router-agnostic redirect is handled in LoginForm after success
 */

export default function LoginPage() {
  return (
    <div
      style={{
        minHeight: "100vh",
        padding: 18,
        display: "grid",
        placeItems: "center",
        background:
          "radial-gradient(1200px 600px at 18% 18%, rgba(59,130,246,0.16), transparent 60%)," +
          "radial-gradient(900px 520px at 85% 10%, rgba(16,185,129,0.14), transparent 58%)," +
          "radial-gradient(900px 520px at 80% 90%, rgba(236,72,153,0.08), transparent 62%)," +
          "#070b17",
        position: "relative",
        overflow: "hidden",
      }}
    >
      {/* subtle vignette */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          background:
            "radial-gradient(900px 600px at 50% 0%, rgba(255,255,255,0.06), transparent 55%)," +
            "radial-gradient(900px 700px at 50% 100%, rgba(0,0,0,0.65), transparent 60%)",
          pointerEvents: "none",
        }}
      />

      <Row
        gutter={[16, 16]}
        style={{ width: "min(1120px, 100%)", position: "relative", zIndex: 1 }}
        align="stretch"
      >
        <Col xs={24} lg={12} style={{ display: "flex" }}>
          <AuthBrandPanel />
        </Col>

        <Col xs={24} lg={12} style={{ display: "flex" }}>
          <Card
            style={{
              width: "100%",
              borderRadius: 18,
              border: "1px solid rgba(255,255,255,0.08)",
              background:
                "linear-gradient(180deg, rgba(255,255,255,0.88), rgba(255,255,255,0.96))",
              boxShadow:
                "0 22px 60px rgba(0,0,0,0.45), inset 0 1px 0 rgba(255,255,255,0.50)",
              overflow: "hidden",
              alignSelf: "stretch",
            }}
            bodyStyle={{ padding: 26 }}
          >
            <div style={{ display: "grid", gap: 10, marginBottom: 16 }}>
              <div style={{ display: "grid", gap: 4 }}>
                <Typography.Title
                  level={3}
                  style={{
                    margin: 0,
                    letterSpacing: "-0.02em",
                    color: "#0f172a",
                  }}
                >
                  Secure sign-in
                </Typography.Title>
                <Typography.Text style={{ color: "rgba(15,23,42,0.72)" }}>
                  Use your internal credentials to access the reinsurance
                  platform.
                </Typography.Text>
              </div>

              <div
                style={{
                  padding: "10px 12px",
                  borderRadius: 14,
                  background:
                    "linear-gradient(135deg, rgba(59,130,246,0.08), rgba(16,185,129,0.06))",
                  border: "1px solid rgba(15,23,42,0.08)",
                }}
              >
                <Typography.Text style={{ color: "rgba(15,23,42,0.78)" }}>
                  This system is intended for authorized personnel. All activity
                  is subject to monitoring and audit controls.
                </Typography.Text>
              </div>
            </div>

            <LoginForm />

            <div
              style={{
                marginTop: 18,
                display: "flex",
                justifyContent: "space-between",
                gap: 10,
                flexWrap: "wrap",
                color: "rgba(15,23,42,0.55)",
                fontSize: 12,
              }}
            >
              <div>Security • Compliance • Auditability</div>
              <div>© {new Date().getFullYear()} Internal Systems</div>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
