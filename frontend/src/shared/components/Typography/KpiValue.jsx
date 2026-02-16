// src/shared/components/Typography/KpiValue.jsx
"use strict";

import React, { useMemo } from "react";
import { Statistic, Tooltip } from "antd";

/**
 * KpiValue
 * - Standard KPI number presentation (dashboards)
 * - Supports prefix/suffix and tooltip
 *
 * Usage:
 * <KpiValue title="Claims Ratio" value={0.42} suffix="%" precision={2} />
 * <KpiValue title="Total Exposure" value={123456789} prefix="₹" />
 */

export default function KpiValue({
  title,
  value,
  prefix,
  suffix,
  precision,
  tooltip,
  valueStyle,
  formatter,
  style,
}) {
  const display = useMemo(() => {
    if (typeof formatter === "function") return formatter(value);
    return value;
  }, [value, formatter]);

  const node = (
    <Statistic
      title={title}
      value={display}
      prefix={prefix}
      suffix={suffix}
      precision={precision}
      valueStyle={{
        fontWeight: 700,
        letterSpacing: 0.2,
        ...valueStyle,
      }}
    />
  );

  if (!tooltip) return <div style={style}>{node}</div>;

  return (
    <div style={style}>
      <Tooltip title={tooltip}>{node}</Tooltip>
    </div>
  );
}
