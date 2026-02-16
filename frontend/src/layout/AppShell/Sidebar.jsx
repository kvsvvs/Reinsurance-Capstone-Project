// src/layout/AppShell/Sidebar.jsx
"use strict";

import React, { useMemo } from "react";
import { Menu, Typography } from "antd";
import { useLocation, useNavigate } from "react-router-dom";
import { NAV_ITEMS, APP_META } from "./layout.config";
import usePermissions from "../../shared/hooks/usePermissions";
import useAuth from "../../shared/hooks/useAuth";

/**
 * Sidebar
 * - Renders RBAC-aware nav
 * - Supports groups + submenus
 */

function isAllowed(item, auth, perms) {
  if (!item) return false;

  if (Array.isArray(item.roles) && item.roles.length) {
    const role = String(auth.user?.role || "");
    if (!item.roles.includes(role)) return false;
  }

  if (Array.isArray(item.anyPermissions) && item.anyPermissions.length) {
    const ok = item.anyPermissions.some((p) => perms.can(p));
    if (!ok) return false;
  }

  if (Array.isArray(item.allPermissions) && item.allPermissions.length) {
    const ok = item.allPermissions.every((p) => perms.can(p));
    if (!ok) return false;
  }

  return true;
}

function flattenItems(items, auth, perms) {
  const out = [];
  for (const it of items) {
    if (it.type === "group") {
      const children = (it.children || []).filter((c) =>
        isAllowed(c, auth, perms),
      );
      if (children.length) out.push({ ...it, children });
      continue;
    }

    if (it.type === "submenu") {
      if (!isAllowed(it, auth, perms)) continue;
      const children = (it.children || []).filter((c) =>
        isAllowed(c, auth, perms),
      );
      if (!children.length) continue;
      out.push({ ...it, children });
      continue;
    }

    if (isAllowed(it, auth, perms)) out.push(it);
  }
  return out;
}

function findSelectedKey(items, pathname) {
  // naive match: pick the first item whose path is a prefix of pathname
  let best = null;
  const walk = (arr) => {
    for (const it of arr) {
      if (
        it.path &&
        (pathname === it.path || pathname.startsWith(it.path + "/"))
      ) {
        best = it.key;
      }
      if (it.children) walk(it.children);
    }
  };
  walk(items);
  return best;
}

export default function Sidebar() {
  const auth = useAuth();
  const perms = usePermissions();
  const location = useLocation();
  const navigate = useNavigate();

  const items = useMemo(
    () => flattenItems(NAV_ITEMS, auth, perms),
    [auth, perms],
  );

  const selectedKey = useMemo(
    () => findSelectedKey(items, location.pathname),
    [items, location.pathname],
  );

  const menuItems = useMemo(() => {
    const build = (it) => {
      if (it.type === "group") {
        return {
          type: "group",
          key: it.key,
          label: it.label,
          children: it.children.map(build),
        };
      }

      if (it.type === "submenu") {
        return {
          key: it.key,
          label: it.label,
          children: it.children.map(build),
        };
      }

      return {
        key: it.key,
        label: it.label,
      };
    };

    return items.map(build);
  }, [items]);

  function onClick({ key }) {
    // Find path by key
    const findPath = (arr) => {
      for (const it of arr) {
        if (it.key === key && it.path) return it.path;
        if (it.children) {
          const p = findPath(it.children);
          if (p) return p;
        }
      }
      return null;
    };

    const path = findPath(items);
    if (path) navigate(path);
  }

  return (
    <div
      style={{
        height: "100%",
        display: "grid",
        gridTemplateRows: "auto 1fr auto",
      }}
    >
      <div style={{ padding: 16, borderBottom: "1px solid rgba(0,0,0,0.06)" }}>
        <Typography.Title level={5} style={{ margin: 0 }}>
          {APP_META.shortName}
        </Typography.Title>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          {APP_META.brandName}
        </Typography.Text>
      </div>

      <div style={{ padding: 8, overflow: "auto" }}>
        <Menu
          mode="inline"
          selectedKeys={selectedKey ? [selectedKey] : []}
          items={menuItems}
          onClick={onClick}
          style={{ borderRight: 0 }}
        />
      </div>

      <div style={{ padding: 12, borderTop: "1px solid rgba(0,0,0,0.06)" }}>
        <Typography.Text type="secondary" style={{ fontSize: 12 }}>
          Signed in as <b>{auth.user?.username || auth.user?.email || "—"}</b>
        </Typography.Text>
      </div>
    </div>
  );
}
