// src/application/services/encryption.service.js
"use strict";

const crypto = require("crypto");
const env = require("../../config/env");
const ValidationError = require("../../shared/errors/ValidationError");



const VERSION = "v1";

function _loadKey() {
  const raw = env.FIELD_ENCRYPTION_KEY;
  if (!raw) {
    throw new ValidationError({
      code: "ENCRYPTION_KEY_MISSING",
      message: "FIELD_ENCRYPTION_KEY is not configured",
    });
  }

  let key;
  try {
    const b = Buffer.from(raw, "base64");
    if (b.length === 32) key = b;
  } catch (_) {
    // ignore
  }

  if (!key) {
    try {
      const h = Buffer.from(raw, "hex");
      if (h.length === 32) key = h;
    } catch (_) {
      // ignore
    }
  }

  if (!key) {
    throw new ValidationError({
      code: "ENCRYPTION_KEY_INVALID",
      message: "FIELD_ENCRYPTION_KEY must be 32 bytes (base64 or hex)",
    });
  }

  return key;
}

function encryptString(plainText) {
  if (plainText === null || plainText === undefined) return null;
  if (typeof plainText !== "string") {
    throw new ValidationError({
      code: "ENCRYPT_INPUT_INVALID",
      message: "encryptString expects a string",
    });
  }

  const key = _loadKey();
  const iv = crypto.randomBytes(12); // recommended for GCM
  const cipher = crypto.createCipheriv("aes-256-gcm", key, iv);

  const ciphertext = Buffer.concat([
    cipher.update(plainText, "utf8"),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();

  return `${VERSION}:${iv.toString("base64")}:${tag.toString("base64")}:${ciphertext.toString("base64")}`;
}

function decryptString(payload) {
  if (payload === null || payload === undefined) return null;
  if (typeof payload !== "string") {
    throw new ValidationError({
      code: "DECRYPT_INPUT_INVALID",
      message: "decryptString expects a string",
    });
  }

  const parts = payload.split(":");
  if (parts.length !== 4) {
    throw new ValidationError({
      code: "DECRYPT_FORMAT_INVALID",
      message: "Encrypted payload format invalid",
    });
  }

  const [version, ivB64, tagB64, dataB64] = parts;
  if (version !== VERSION) {
    throw new ValidationError({
      code: "DECRYPT_VERSION_UNSUPPORTED",
      message: `Unsupported version: ${version}`,
    });
  }

  const key = _loadKey();
  const iv = Buffer.from(ivB64, "base64");
  const tag = Buffer.from(tagB64, "base64");
  const data = Buffer.from(dataB64, "base64");

  try {
    const decipher = crypto.createDecipheriv("aes-256-gcm", key, iv);
    decipher.setAuthTag(tag);

    const plain = Buffer.concat([decipher.update(data), decipher.final()]);
    return plain.toString("utf8");
  } catch (err) {
    throw new ValidationError({
      code: "DECRYPT_FAILED",
      message: "Failed to decrypt payload",
      details: { reason: err?.name || "DECRYPT_ERROR" },
      cause: err,
    });
  }
}

module.exports = {
  encryptString,
  decryptString,
};
