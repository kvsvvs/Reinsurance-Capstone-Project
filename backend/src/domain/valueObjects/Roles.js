// src/domain/valueObjects/Roles.js
"use strict";

const { ROLES, ROLE_VALUES } = require("../../shared/constants/roles");

/**
 * Roles Value Object
 * - Validates a role string
 * - Provides helpers for comparisons
 */
class Roles {
  constructor(value) {
    if (!ROLE_VALUES.includes(value)) {
      throw new Error(`Invalid role: ${value}`);
    }
    this.value = value;
    Object.freeze(this);
  }

  static underwriter() {
    return new Roles(ROLES.UNDERWRITER);
  }

  static claimsAdjuster() {
    return new Roles(ROLES.CLAIMS_ADJUSTER);
  }

  static reinsuranceManager() {
    return new Roles(ROLES.REINSURANCE_MANAGER);
  }

  static admin() {
    return new Roles(ROLES.ADMIN);
  }

  isAdmin() {
    return this.value === ROLES.ADMIN;
  }

  equals(other) {
    return other instanceof Roles && other.value === this.value;
  }

  toString() {
    return this.value;
  }
}

module.exports = Roles;
