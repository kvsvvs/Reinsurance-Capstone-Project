// src/layout/Page/PageContainer.jsx
"use strict";

import React from "react";

/**
 * PageContainer
 * - Consistent content wrapper for pages
 * - Keeps enterprise spacing and max-width
 */

export default function PageContainer({ children, style }) {
  return (
    <div
      style={{
        width: "100%",
        maxWidth: 1400,
        margin: "0 auto",
        display: "grid",
        gap: 12,
        ...style,
      }}
    >
      {children}
    </div>
  );
}
