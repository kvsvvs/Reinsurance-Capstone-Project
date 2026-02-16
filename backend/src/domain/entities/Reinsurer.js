// src/domain/entities/Reinsurer.js
"use strict";

const { REINSURER_RATING } = require("../../config/constants");
// If you prefer a strict shared/constants placement, move REINSURER_RATING there and import from shared/constants.

const REINSURER_RATING_VALUES = Object.freeze(Object.values(REINSURER_RATING));

class Reinsurer {
  constructor(props = {}) {
    const {
      id,
      name,
      code,
      country,
      rating,
      contactEmail,
      status = "ACTIVE",
      createdAt = null,
      updatedAt = null,
    } = props;

    this.id = id ?? null;
    this.name = name ?? "";
    this.code = code ?? "";
    this.country = country ?? "";
    this.rating = rating ?? null;
    this.contactEmail = contactEmail ?? "";
    this.status = status;

    this.createdAt = createdAt ? new Date(createdAt) : null;
    this.updatedAt = updatedAt ? new Date(updatedAt) : null;

    this.assertValid();
  }

  assertValid() {
    if (
      !this.name ||
      typeof this.name !== "string" ||
      this.name.trim().length < 2
    ) {
      throw new Error("Reinsurer.name must be at least 2 characters");
    }
    if (
      !this.code ||
      typeof this.code !== "string" ||
      this.code.trim().length < 2
    ) {
      throw new Error("Reinsurer.code must be at least 2 characters");
    }
    if (!this.country || typeof this.country !== "string") {
      throw new Error("Reinsurer.country is required");
    }
    if (!REINSURER_RATING_VALUES.includes(this.rating)) {
      throw new Error(
        `Reinsurer.rating must be one of: ${REINSURER_RATING_VALUES.join(", ")}`,
      );
    }
    if (
      !this.contactEmail ||
      typeof this.contactEmail !== "string" ||
      !this.contactEmail.includes("@")
    ) {
      throw new Error("Reinsurer.contactEmail must be a valid email");
    }
    if (!["ACTIVE", "INACTIVE"].includes(this.status)) {
      throw new Error("Reinsurer.status must be ACTIVE or INACTIVE");
    }
  }

  isActive() {
    return this.status === "ACTIVE";
  }

  static fromPersistence(doc) {
    if (!doc) return null;
    return new Reinsurer({
      id: doc.id || doc._id?.toString?.() || null,
      name: doc.name,
      code: doc.code,
      country: doc.country,
      rating: doc.rating,
      contactEmail: doc.contactEmail,
      status: doc.status,
      createdAt: doc.createdAt,
      updatedAt: doc.updatedAt,
    });
  }
}

module.exports = Reinsurer;
