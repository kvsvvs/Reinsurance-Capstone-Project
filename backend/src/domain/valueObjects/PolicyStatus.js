// src/domain/valueObjects/PolicyStatus.js
"use strict";

const {
  POLICY_STATUS,
  POLICY_STATUS_VALUES,
} = require("../../shared/constants/policy");

class PolicyStatus {
  constructor(value) {
    if (!POLICY_STATUS_VALUES.includes(value)) {
      throw new Error(`Invalid PolicyStatus: ${value}`);
    }
    this.value = value;
    Object.freeze(this);
  }

  static draft() {
    return new PolicyStatus(POLICY_STATUS.DRAFT);
  }

  static pendingApproval() {
    return new PolicyStatus(POLICY_STATUS.PENDING_APPROVAL);
  }

  static active() {
    return new PolicyStatus(POLICY_STATUS.ACTIVE);
  }

  isDraft() {
    return this.value === POLICY_STATUS.DRAFT;
  }

  isPendingApproval() {
    return this.value === POLICY_STATUS.PENDING_APPROVAL;
  }

  isActive() {
    return this.value === POLICY_STATUS.ACTIVE;
  }

  equals(other) {
    return other instanceof PolicyStatus && other.value === this.value;
  }

  toString() {
    return this.value;
  }
}

module.exports = PolicyStatus;
