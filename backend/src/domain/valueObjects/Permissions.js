// src/domain/valueObjects/Permissions.js
"use strict";

const { PERMISSION_VALUES } = require("../../shared/constants/permissions");

/**
 * Permissions Value Object
 * - Wraps a permission key
 * - Guards against invalid permission strings
 */
class Permissions {
  constructor(value) {
    if (!PERMISSION_VALUES.includes(value)) {
      throw new Error(`Invalid permission: ${value}`);
    }
    this.value = value;
    Object.freeze(this);
  }

  equals(other) {
    return other instanceof Permissions && other.value === this.value;
  }

  toString() {
    return this.value;
  }
}

module.exports = Permissions;
