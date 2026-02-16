// src/application/services/claimNumber.service.js
"use strict";

const crypto = require("crypto");

const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
function _base32FromBuffer(buf) {
  let bits = 0;
  let value = 0;
  let output = "";
  for (const byte of buf) {
    value = (value << 8) | byte;
    bits += 8;
    while (bits >= 5) {
      output += ALPHABET[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) output += ALPHABET[(value << (5 - bits)) & 31];
  return output;
}

function _dateStamp(d = new Date()) {
  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  return `${yyyy}${mm}${dd}`;
}

function _checksum2(str) {
  const hash = crypto.createHash("sha1").update(str).digest();
  return _base32FromBuffer(hash).slice(0, 2);
}

function generateClaimNumber(date = new Date()) {
  const stamp = _dateStamp(date);

  const rand = crypto.randomBytes(6); // 48 bits
  const token = _base32FromBuffer(rand).replace(/=+$/g, "").slice(0, 7);

  const core = `CLM-${stamp}-${token}`;
  const check = _checksum2(core);

  return `${core}-${check}`;
}

module.exports = {
  generateClaimNumber,
};
