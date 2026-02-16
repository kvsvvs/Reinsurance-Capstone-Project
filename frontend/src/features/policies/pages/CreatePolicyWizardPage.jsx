// src/features/policies/pages/CreatePolicyWizardPage.jsx
"use strict";

import React from "react";
import { Card } from "antd";
import CreatePolicyWizard from "../components/CreatePolicyWizard/CreatePolicyWizard";

export default function CreatePolicyWizardPage() {
  return (
    <Card title="Create Policy" style={{ borderRadius: 12 }}>
      <CreatePolicyWizard />
    </Card>
  );
}
