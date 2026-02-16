// src/domain/entities/User.js
"use strict";

const { ROLES, ROLE_VALUES } = require("../../shared/constants/roles");
const { PERMISSION_VALUES } = require("../../shared/constants/permissions");

/**
 * Domain entity: User
 * - Pure representation of a user in the business domain.
 * - No persistence concerns (no mongoose, no DB types).
 * - Validation here is "domain sanity", not request validation.
 */
class User {
  /**
   * @param {Object} props
   */
  constructor(props = {}) {
    const {
      id,
      username,
      email,
      role = ROLES.UNDERWRITER,
      permissions = [],
      status = "ACTIVE",
      lastLoginAt = null,
      createdAt = null,
      updatedAt = null,
    } = props;

    this.id = id ?? null;
    this.username = username ?? "";
    this.email = email ?? "";
    this.role = role;
    this.permissions = Array.isArray(permissions) ? permissions : [];
    this.status = status;
    this.lastLoginAt = lastLoginAt ? new Date(lastLoginAt) : null;
    this.createdAt = createdAt ? new Date(createdAt) : null;
    this.updatedAt = updatedAt ? new Date(updatedAt) : null;

    this.assertValid();
  }

  assertValid() {
    if (
      !this.username ||
      typeof this.username !== "string" ||
      this.username.trim().length < 3
    ) {
      throw new Error("User.username must be at least 3 characters");
    }
    if (
      !this.email ||
      typeof this.email !== "string" ||
      !this.email.includes("@")
    ) {
      throw new Error("User.email must be a valid email");
    }
    if (!ROLE_VALUES.includes(this.role)) {
      throw new Error(`User.role must be one of: ${ROLE_VALUES.join(", ")}`);
    }
    if (this.permissions.some((p) => !PERMISSION_VALUES.includes(p))) {
      throw new Error("User.permissions contains invalid permission");
    }
    if (!["ACTIVE", "INACTIVE"].includes(this.status)) {
      throw new Error("User.status must be ACTIVE or INACTIVE");
    }
  }

  isActive() {
    return this.status === "ACTIVE";
  }

  hasPermission(permission) {
    return this.permissions.includes(permission);
  }

  static fromPersistence(doc) {
    if (!doc) return null;
    return new User({
      id: doc.id || doc._id?.toString?.() || null,
      username: doc.username,
      email: doc.email,
      role: doc.role,
      permissions: doc.permissions,
      status: doc.status,
      lastLoginAt: doc.lastLoginAt,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }
}

module.exports = User;
