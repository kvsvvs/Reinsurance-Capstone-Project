// src/features/policies/components/PolicyStatusBadge.jsx
"use strict";

import React from "react";
import StatusBadge from "../../../shared/components/StatusBadge/StatusBadge";

export default function PolicyStatusBadge({ status }) {
  return <StatusBadge domain="policies" status={status} />;
}
