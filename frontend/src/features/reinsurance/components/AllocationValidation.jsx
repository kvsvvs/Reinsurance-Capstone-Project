// src/features/reinsurance/components/AllocationValidation.jsx
"use strict";

import React, { useMemo } from "react";
import { Alert, Typography } from "antd";

/**
 * AllocationValidation
 * Expects:
 * validation: { warnings: [], errors: [] }
 * Shows compliance-grade banner
 */

export default function AllocationValidation({ validation }) {
  const { warnings, errors } = useMemo(() => {
    const v = validation || {};
    return {
      warnings: Array.isArray(v.warnings) ? v.warnings : [],
      errors: Array.isArray(v.errors) ? v.errors : [],
    };
  }, [validation]);

  if (!warnings.length && !errors.length) {
    return (
      <Alert
        type="success"
        showIcon
        message="Allocation validation passed"
        description="No warnings or errors reported by allocation engine."
      />
    );
  }

  return (
    <div style={{ display: "grid", gap: 10 }}>
      {errors.length ? (
        <Alert
          type="error"
          showIcon
          message="Allocation errors"
          description={
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {errors.slice(0, 6).map((e, i) => (
                <li key={i}>{String(e)}</li>
              ))}
              {errors.length > 6 ? (
                <li>
                  <Typography.Text type="secondary">
                    +{errors.length - 6} more…
                  </Typography.Text>
                </li>
              ) : null}
            </ul>
          }
        />
      ) : null}

      {warnings.length ? (
        <Alert
          type="warning"
          showIcon
          message="Allocation warnings"
          description={
            <ul style={{ margin: 0, paddingLeft: 18 }}>
              {warnings.slice(0, 6).map((w, i) => (
                <li key={i}>{String(w)}</li>
              ))}
              {warnings.length > 6 ? (
                <li>
                  <Typography.Text type="secondary">
                    +{warnings.length - 6} more…
                  </Typography.Text>
                </li>
              ) : null}
            </ul>
          }
        />
      ) : null}
    </div>
  );
}
