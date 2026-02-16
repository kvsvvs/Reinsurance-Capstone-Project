// src/shared/constants/policy.js
"use strict";

/**
 * Policy domain constants. Keep enums stable.
 */

const POLICY_STATUS = Object.freeze({
  DRAFT: "DRAFT",
  PENDING_APPROVAL: "PENDING_APPROVAL",
  ACTIVE: "ACTIVE",
  SUSPENDED: "SUSPENDED",
  EXPIRED: "EXPIRED",
});

const POLICY_STATUS_VALUES = Object.freeze(Object.values(POLICY_STATUS));

const LINE_OF_BUSINESS = Object.freeze({
  HEALTH: "HEALTH",
  MOTOR: "MOTOR",
  LIFE: "LIFE",
  PROPERTY: "PROPERTY",
});

const LINE_OF_BUSINESS_VALUES = Object.freeze(Object.values(LINE_OF_BUSINESS));

const INSURED_TYPE = Object.freeze({
  INDIVIDUAL: "INDIVIDUAL",
  CORPORATE: "CORPORATE",
});

const INSURED_TYPE_VALUES = Object.freeze(Object.values(INSURED_TYPE));

/**
 * Optional: risk category for underwriting heuristics.
 * Can later be replaced with a numeric score.
 */
const RISK_CATEGORY = Object.freeze({
  LOW: "LOW",
  MEDIUM: "MEDIUM",
  HIGH: "HIGH",
});

const RISK_CATEGORY_VALUES = Object.freeze(Object.values(RISK_CATEGORY));

/**
 * Enterprise-style workflow constraints (can be used in validators/rules).
 */
const POLICY_WORKFLOW = Object.freeze({
  TRANSITIONS: Object.freeze({
    [POLICY_STATUS.DRAFT]: Object.freeze([POLICY_STATUS.PENDING_APPROVAL]),
    [POLICY_STATUS.PENDING_APPROVAL]: Object.freeze([
      POLICY_STATUS.ACTIVE,
      POLICY_STATUS.DRAFT,
    ]), // approve -> ACTIVE, reject -> DRAFT (or REJECTED if you add later)
    [POLICY_STATUS.ACTIVE]: Object.freeze([
      POLICY_STATUS.SUSPENDED,
      POLICY_STATUS.EXPIRED,
    ]),
    [POLICY_STATUS.SUSPENDED]: Object.freeze([
      POLICY_STATUS.ACTIVE,
      POLICY_STATUS.EXPIRED,
    ]),
    [POLICY_STATUS.EXPIRED]: Object.freeze([]),
  }),
});

module.exports = {
  POLICY_STATUS,
  POLICY_STATUS_VALUES,
  LINE_OF_BUSINESS,
  LINE_OF_BUSINESS_VALUES,
  INSURED_TYPE,
  INSURED_TYPE_VALUES,
  RISK_CATEGORY,
  RISK_CATEGORY_VALUES,
  POLICY_WORKFLOW,
};
