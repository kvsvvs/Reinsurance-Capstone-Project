// src/domain/valueObjects/Money.js
"use strict";

const { ValidationError } = require("../../shared/errors/ValidationError");

class Money {
  constructor({ amountMinor, currency = "INR" } = {}) {
    if (!Number.isInteger(amountMinor)) {
      throw new Error("Money.amountMinor must be an integer (minor units)");
    }
    if (amountMinor < 0) {
      throw new Error("Money.amountMinor cannot be negative");
    }
    if (!currency || typeof currency !== "string") {
      throw new Error("Money.currency must be a string");
    }

    this.amountMinor = amountMinor;
    this.currency = currency.toUpperCase();

    Object.freeze(this);
  }

  static INRFromRupees(rupees) {
    if (typeof rupees !== "number" || !Number.isFinite(rupees) || rupees < 0) {
      throw new Error("Money.INRFromRupees requires a non-negative number");
    }
    return new Money({
      amountMinor: Math.round(rupees * 100),
      currency: "INR",
    });
  }

  toRupees() {
    this._assertCurrency("INR");
    return this.amountMinor / 100;
  }

  add(other) {
    this._assertSameCurrency(other);
    return new Money({
      amountMinor: this.amountMinor + other.amountMinor,
      currency: this.currency,
    });
  }

  subtract(other) {
    this._assertSameCurrency(other);
    const next = this.amountMinor - other.amountMinor;
    if (next < 0)
      throw new Error("Money subtraction cannot result in negative amount");
    return new Money({ amountMinor: next, currency: this.currency });
  }

  multiplyPercent(percent) {
    if (
      typeof percent !== "number" ||
      !Number.isFinite(percent) ||
      percent < 0
    ) {
      throw new Error("Money.multiplyPercent requires a non-negative percent");
    }
    // rounding to nearest minor unit
    const minor = Math.round((this.amountMinor * percent) / 100);
    return new Money({ amountMinor: minor, currency: this.currency });
  }

  isZero() {
    return this.amountMinor === 0;
  }

  _assertSameCurrency(other) {
    if (!(other instanceof Money)) throw new Error("Expected Money instance");
    if (this.currency !== other.currency) throw new Error("Currency mismatch");
  }

  _assertCurrency(currency) {
    if (this.currency !== currency) {
      throw new Error(`Unsupported currency conversion for ${this.currency}`);
    }
  }
}

module.exports = Money;
