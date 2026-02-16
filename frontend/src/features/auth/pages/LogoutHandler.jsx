// src/features/auth/pages/LogoutHandler.jsx
"use strict";

import React, { useEffect } from "react";
import { Spin } from "antd";
import useLogout from "../hooks/useLogout";

/**
 * LogoutHandler
 * - Useful for "Logout" route: /logout
 * - Executes logout then redirects to /login
 */

export default function LogoutHandler() {
  const logout = useLogout();

  useEffect(() => {
    logout({ allDevices: false }).finally(() => {
      window.location.assign("/login");
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ minHeight: "60vh", display: "grid", placeItems: "center" }}>
      <div style={{ display: "grid", justifyItems: "center", gap: 10 }}>
        <Spin size="large" />
        <div style={{ opacity: 0.75 }}>Signing you out…</div>
      </div>
    </div>
  );
}
