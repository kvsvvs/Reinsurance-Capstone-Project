// src/features/treaties/pages/TreatyFormPage.jsx
"use strict";

import React from "react";
import { Card } from "antd";
import { useParams } from "react-router-dom";
import TreatyForm from "../components/TreatyForm";

/**
 * TreatyFormPage
 * - /treaties/new (create)
 * - /treaties/:treatyId/edit (update)
 * For update, fetching details endpoint isn't specified in contract list.
 * We provide UI ready for "edit mode" (pass treatyId). Hook can be added later.
 */

export default function TreatyFormPage() {
  const params = useParams();
  const treatyId = params.treatyId;

  return (
    <Card
      title={treatyId ? "Update Treaty" : "Create Treaty"}
      style={{ borderRadius: 12 }}
    >
      <TreatyForm treatyId={treatyId || null} />
    </Card>
  );
}
