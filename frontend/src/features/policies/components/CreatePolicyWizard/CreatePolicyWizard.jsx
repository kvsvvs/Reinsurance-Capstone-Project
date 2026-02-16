// src/features/policies/components/CreatePolicyWizard/CreatePolicyWizard.jsx
"use strict";

import React, { useMemo, useState } from "react";
import { Button, Steps, Typography } from "antd";
import PolicyStepGeneral from "./steps/PolicyStepGeneral";
import PolicyStepCoverage from "./steps/PolicyStepCoverage";
import PolicyStepReview from "./steps/PolicyStepReview";
import useCreateDraftPolicy from "../../hooks/useCreateDraftPolicy";
import useUpdateDraftPolicy from "../../hooks/useUpdateDraftPolicy";
import {
  createDraftPolicySchema,
  policyStepCoverageSchema,
  policyStepGeneralSchema,
} from "../../policies.schemas";
import { toast } from "../../../../shared/components/Feedback/toast";

/**
 * CreatePolicyWizard
 * 3-step enterprise flow:
 * 1) General
 * 2) Coverage
 * 3) Review
 *
 * Strategy:
 * - Create draft at step 3 submit (single call) OR create draft early then patch.
 * Here we:
 * - Create draft on step 3 confirm
 * - If backend needs draft created earlier, switch to create at step 1 then patch on step 2.
 */

export default function CreatePolicyWizard() {
  const [step, setStep] = useState(0);

  const createDraft = useCreateDraftPolicy();
  const updateDraft = useUpdateDraftPolicy();

  // Local wizard state (payload-ready)
  const [model, setModel] = useState({
    insuredName: "",
    insuredType: "CORPORATE",
    lineOfBusiness: "PROPERTY",
    riskCategory: "MEDIUM",
    effectiveFrom: null,
    effectiveTo: null,

    sumInsured: null,
    premium: null,
    retentionLimit: null,
  });

  const steps = useMemo(
    () => [
      {
        title: "General",
        content: <PolicyStepGeneral value={model} onChange={setModel} />,
      },
      {
        title: "Coverage",
        content: <PolicyStepCoverage value={model} onChange={setModel} />,
      },
      { title: "Review", content: <PolicyStepReview value={model} /> },
    ],
    [model],
  );

  const isBusy = createDraft.isPending || updateDraft.isPending;

  const next = async () => {
    if (step === 0) {
      const parsed = policyStepGeneralSchema.safeParse(model);
      if (!parsed.success) {
        toast.error(parsed.error.errors?.[0]?.message || "Invalid inputs");
        return;
      }
      setStep(1);
      return;
    }

    if (step === 1) {
      const parsed = policyStepCoverageSchema.safeParse(model);
      if (!parsed.success) {
        toast.error(
          parsed.error.errors?.[0]?.message || "Invalid coverage inputs",
        );
        return;
      }
      setStep(2);
      return;
    }

    if (step === 2) {
      // Final submit -> create draft
      const parsed = createDraftPolicySchema.safeParse(model);
      if (!parsed.success) {
        toast.error(parsed.error.errors?.[0]?.message || "Invalid inputs");
        return;
      }

      const payload = toDraftPayload(parsed.data);

      const res = await createDraft.mutateAsync(payload);
      // If API returns new policy id, redirect
      const newId = res?.id || res?.policyId || res?.policy?.id;
      toast.success("Draft policy created");
      window.location.assign(newId ? `/policies/${newId}` : "/policies");
    }
  };

  const prev = () => setStep((s) => Math.max(0, s - 1));

  return (
    <div style={{ display: "grid", gap: 16 }}>
      <Steps current={step} items={steps.map((s) => ({ title: s.title }))} />

      <div>{steps[step].content}</div>

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginTop: 6,
        }}
      >
        <Button disabled={step === 0 || isBusy} onClick={prev}>
          Back
        </Button>

        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {isBusy ? (
            <Typography.Text type="secondary">Saving…</Typography.Text>
          ) : null}
          <Button type="primary" loading={isBusy} onClick={next}>
            {step < 2 ? "Continue" : "Create Draft"}
          </Button>
        </div>
      </div>
    </div>
  );
}

function toDraftPayload(m) {
  return {
    insuredName: m.insuredName,
    insuredType: m.insuredType,
    lineOfBusiness: m.lineOfBusiness,
    riskCategory: m.riskCategory,
    effectiveFrom: m.effectiveFrom,
    effectiveTo: m.effectiveTo,
    sumInsured: m.sumInsured,
    premium: m.premium,
    retentionLimit: m.retentionLimit,
  };
}
