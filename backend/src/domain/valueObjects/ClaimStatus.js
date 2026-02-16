// src/domain/valueObjects/ClaimStatus.js
"use strict";

const {
  CLAIM_STATUS,
  CLAIM_STATUS_VALUES,
} = require("../../shared/constants/claims");

/**
 * ClaimStatus Value Object
 * - Normalizes claim status into a safe type.
 */
class ClaimStatus {
  constructor(value) {
    if (!CLAIM_STATUS_VALUES.includes(value)) {
      throw new Error(`Invalid ClaimStatus: ${value}`);
    }
    this.value = value;
    Object.freeze(this);
  }

  static submitted() {
    return new ClaimStatus(CLAIM_STATUS.SUBMITTED);
  }

  static inReview() {
    return new ClaimStatus(CLAIM_STATUS.IN_REVIEW);
  }

  static approved() {
    return new ClaimStatus(CLAIM_STATUS.APPROVED);
  }

  static rejected() {
    return new ClaimStatus(CLAIM_STATUS.REJECTED);
  }

  static settled() {
    return new ClaimStatus(CLAIM_STATUS.SETTLED);
  }

  equals(other) {
    return other instanceof ClaimStatus && other.value === this.value;
  }

  toString() {
    return this.value;
  }
}

module.exports = ClaimStatus;
