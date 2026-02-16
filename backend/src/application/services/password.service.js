// src/application/services/password.service.js
"use strict";

const bcrypt = require("bcryptjs");
const ValidationError = require("../../shared/errors/ValidationError");

const SALT_ROUNDS = Number(process.env.BCRYPT_SALT_ROUNDS || 12);

function _assertPassword(password) {
  if (!password || typeof password !== "string" || password.length < 8) {
    throw new ValidationError({
      code: "WEAK_PASSWORD",
      message: "Password must be at least 8 characters",
    });
  }
}

async function hashPassword(password) {
  _assertPassword(password);

  if (!Number.isInteger(SALT_ROUNDS) || SALT_ROUNDS < 10 || SALT_ROUNDS > 15) {
    throw new ValidationError({
      code: "INVALID_SALT_ROUNDS",
      message: "BCRYPT_SALT_ROUNDS must be between 10 and 15",
    });
  }

  const salt = await bcrypt.genSalt(SALT_ROUNDS);
  return bcrypt.hash(password, salt);
}

async function verifyPassword(password, passwordHash) {
  if (typeof password !== "string" || !password) return false;
  if (typeof passwordHash !== "string" || !passwordHash) return false;
  return bcrypt.compare(password, passwordHash);
}

module.exports = {
  hashPassword,
  verifyPassword,
};
