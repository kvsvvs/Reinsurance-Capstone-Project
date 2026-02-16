// src/layout/AppShell/Breadcrumbs.jsx
"use strict";

import React, { useMemo } from "react";
import { Breadcrumb, Typography } from "antd";
import { Link, useLocation } from "react-router-dom";
import { ROUTES } from "../../routes/route.constants";

/**
 * Breadcrumbs
 * - Simple path-based breadcrumbs with friendly labels
 * - If you want exact titles, plug in a route-to-label map.
 */

const LABELS = {
  [ROUTES.DASHBOARD]: "Dashboard",
  [ROUTES.USERS]: "Users",
  [ROUTES.POLICIES]: "Policies",
  [ROUTES.CLAIMS]: "Claims",
  [ROUTES.REINSURERS]: "Reinsurers",
  [ROUTES.TREATIES]: "Treaties",
  [ROUTES.AUDIT]: "Audit",
  [ROUTES.ADMIN]: "Admin",
  [ROUTES.REINSURANCE_RISK_ALLOCATION]: "Risk Allocation",
  [ROUTES.REINSURANCE_EXPOSURE]: "Reinsurer Exposure",
};

function labelFor(segmentPath) {
  if (LABELS[segmentPath]) return LABELS[segmentPath];
  const parts = segmentPath.split("/").filter(Boolean);
  const last = parts[parts.length - 1] || "";
  return last ? last.replace(/[-_]/g, " ") : "Home";
}

export default function Breadcrumbs() {
  const location = useLocation();

  const crumbs = useMemo(() => {
    const parts = location.pathname.split("/").filter(Boolean);
    const out = [{ path: ROUTES.DASHBOARD, label: "Dashboard" }];

    let acc = "";
    for (const p of parts) {
      acc += `/${p}`;
      if (acc === ROUTES.DASHBOARD) continue;
      out.push({ path: acc, label: labelFor(acc) });
    }

    // de-dupe
    const seen = new Set();
    return out.filter((c) => {
      const key = c.path;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
  }, [location.pathname]);

  return (
    <Breadcrumb
      items={crumbs.map((c, idx) => ({
        title:
          idx === crumbs.length - 1 ? (
            <Typography.Text strong>{c.label}</Typography.Text>
          ) : (
            <Link to={c.path}>{c.label}</Link>
          ),
      }))}
    />
  );
}
