// src/shared/components/Loader/Loader.jsx
"use strict";

import React from "react";
import { Spin } from "antd";

/**
 * Loader
 * - Standard app loader with optional text
 * - Use for page-level or inline loading
 *
 * Usage:
 * <Loader />
 * <Loader text="Loading policy..." />
 * <Loader fullscreen />
 */

export default function Loader({
  text,
  size = "large", // 'small' | 'default' | 'large'
  fullscreen = false,
  style,
}) {
  const content = (
    <div style={{ display: "grid", justifyItems: "center", gap: 10 }}>
      <Spin size={size} />
      {text ? <div style={{ opacity: 0.75 }}>{text}</div> : null}
    </div>
  );

  if (!fullscreen)
    return <div style={{ padding: 16, ...style }}>{content}</div>;

  return (
    <div
      style={{
        minHeight: "60vh",
        display: "grid",
        placeItems: "center",
        padding: 24,
        ...style,
      }}
    >
      {content}
    </div>
  );
}
