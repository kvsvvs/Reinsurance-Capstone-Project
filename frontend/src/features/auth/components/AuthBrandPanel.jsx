// src/features/auth/components/AuthBrandPanel.jsx
"use strict";

import React from "react";
import { Typography } from "antd";

/**
 * AuthBrandPanel
 * - Enterprise brand/marketing panel for login screen
 * - Uses public assets if available
 */

export default function AuthBrandPanel() {
  const year = new Date().getFullYear();

  return (
    <div
      style={{
        height: "100%",
        borderRadius: 18,
        padding: 26,
        color: "white",
        position: "relative",
        overflow: "hidden",
        background:
          "radial-gradient(1200px 600px at -10% -10%, rgba(59,130,246,0.55), transparent 60%)," +
          "radial-gradient(900px 520px at 110% 0%, rgba(16,185,129,0.35), transparent 60%)," +
          "linear-gradient(135deg, rgba(15,23,42,0.92), rgba(2,6,23,0.92))",
        border: "1px solid rgba(255,255,255,0.10)",
        boxShadow:
          "0 18px 50px rgba(0,0,0,0.35), inset 0 1px 0 rgba(255,255,255,0.06)",
        display: "grid",
        alignContent: "space-between",
        gap: 18,
      }}
    >
      {/* subtle grid overlay */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          inset: 0,
          backgroundImage:
            "linear-gradient(rgba(255,255,255,0.06) 1px, transparent 1px), " +
            "linear-gradient(90deg, rgba(255,255,255,0.06) 1px, transparent 1px)",
          backgroundSize: "44px 44px",
          opacity: 0.15,
          pointerEvents: "none",
          maskImage:
            "radial-gradient(500px 320px at 25% 25%, black 35%, transparent 70%)",
        }}
      />

      {/* floating accent */}
      <div
        aria-hidden="true"
        style={{
          position: "absolute",
          right: -120,
          bottom: -140,
          width: 420,
          height: 420,
          borderRadius: 999,
          background:
            "radial-gradient(circle at 30% 30%, rgba(59,130,246,0.55), rgba(16,185,129,0.10) 55%, transparent 70%)",
          filter: "blur(2px)",
          opacity: 0.9,
          pointerEvents: "none",
        }}
      />

      {/* Top: brand */}
      <div
        style={{ display: "flex", alignItems: "center", gap: 12, zIndex: 1 }}
      >
        <div
          style={{
            width: 46,
            height: 46,
            borderRadius: 14,
            background:
              "linear-gradient(135deg, rgba(255,255,255,0.10), rgba(255,255,255,0.03))",
            border: "1px solid rgba(255,255,255,0.10)",
            display: "grid",
            placeItems: "center",
            boxShadow: "0 10px 22px rgba(0,0,0,0.25)",
            overflow: "hidden",
          }}
        >
          <img
            src="/assets/logo-mark.svg"
            alt="Logo"
            style={{ width: 28, height: 28 }}
            onError={(e) => {
              // fallback if asset missing
              e.currentTarget.style.display = "none";
            }}
          />
        </div>

        <div style={{ display: "grid", gap: 2 }}>
          <Typography.Title level={4} style={{ margin: 0, color: "white" }}>
            Reinsurance Operations Platform
          </Typography.Title>
          <Typography.Text style={{ color: "rgba(255,255,255,0.72)" }}>
            Underwriting • Claims • Treaties • Exposure Analytics
          </Typography.Text>
        </div>
      </div>

      {/* Middle: message */}
      <div style={{ display: "grid", gap: 12, zIndex: 1 }}>
        <div style={{ display: "grid", gap: 8 }}>
          <Typography.Title
            level={2}
            style={{
              margin: 0,
              color: "white",
              letterSpacing: "-0.02em",
              lineHeight: 1.12,
            }}
          >
            Decision-grade risk clarity,
            <br />
            from policy to portfolio.
          </Typography.Title>

          <Typography.Text
            style={{
              color: "rgba(255,255,255,0.78)",
              fontSize: 14,
              maxWidth: 520,
            }}
          >
            Built for regulated environments: auditable workflows, role-based
            controls, and transparent allocation logic — designed to support
            enterprise governance without slowing execution.
          </Typography.Text>
        </div>

        <div style={{ display: "grid", gap: 10 }}>
          <div style={{ display: "grid", gap: 6 }}>
            <Typography.Text style={{ color: "rgba(255,255,255,0.92)" }}>
              Enterprise-grade foundations
            </Typography.Text>

            <div style={{ display: "grid", gap: 8 }}>
              {[
                {
                  title: "Governed access",
                  desc: "RBAC-driven entitlements with audit-ready traceability.",
                },
                {
                  title: "Allocation transparency",
                  desc: "Deterministic snapshots with validations and explainability.",
                },
                {
                  title: "Operational resilience",
                  desc: "Consistent API envelopes, request IDs, and secure defaults.",
                },
              ].map((x) => (
                <div
                  key={x.title}
                  style={{
                    display: "flex",
                    gap: 10,
                    alignItems: "flex-start",
                    padding: "10px 12px",
                    borderRadius: 14,
                    background: "rgba(255,255,255,0.06)",
                    border: "1px solid rgba(255,255,255,0.08)",
                    boxShadow: "inset 0 1px 0 rgba(255,255,255,0.04)",
                  }}
                >
                  <div
                    style={{
                      width: 10,
                      height: 10,
                      marginTop: 4,
                      borderRadius: 999,
                      background:
                        "linear-gradient(135deg, rgba(59,130,246,0.95), rgba(16,185,129,0.85))",
                      boxShadow: "0 8px 16px rgba(0,0,0,0.28)",
                      flex: "0 0 auto",
                    }}
                  />
                  <div style={{ display: "grid", gap: 2 }}>
                    <Typography.Text
                      style={{ color: "white", fontWeight: 700 }}
                    >
                      {x.title}
                    </Typography.Text>
                    <Typography.Text
                      style={{
                        color: "rgba(255,255,255,0.74)",
                        fontSize: 12,
                        lineHeight: 1.35,
                      }}
                    >
                      {x.desc}
                    </Typography.Text>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            style={{
              marginTop: 6,
              padding: "10px 12px",
              borderRadius: 14,
              background:
                "linear-gradient(135deg, rgba(59,130,246,0.10), rgba(16,185,129,0.06))",
              border: "1px solid rgba(255,255,255,0.08)",
            }}
          >
            <Typography.Text style={{ color: "rgba(255,255,255,0.86)" }}>
              Confidential access for authorized personnel only.
            </Typography.Text>
          </div>
        </div>
      </div>

      {/* Bottom: footer */}
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "flex-end",
          gap: 10,
          zIndex: 1,
          color: "rgba(255,255,255,0.58)",
          fontSize: 12,
        }}
      >
        <div>© {year} Internal Systems • Confidential</div>
        <div style={{ textAlign: "right" }}>
          <div style={{ color: "rgba(255,255,255,0.72)" }}>
            Security • Compliance • Auditability
          </div>
        </div>
      </div>
    </div>
  );
}
