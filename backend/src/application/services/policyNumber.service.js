// src/application/services/policyNumber.service.js
"use strict";

const crypto = require("crypto");



const ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567"; // RFC4648 base32 chars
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
  // simple checksum for human error detection (not security)
  const hash = crypto.createHash("sha1").update(str).digest();
  const cs = _base32FromBuffer(hash).slice(0, 2);
  return cs;
}

function generatePolicyNumber(date = new Date()) {
  const stamp = _dateStamp(date);

  const rand = crypto.randomBytes(5); // 40 bits
  const token = _base32FromBuffer(rand).replace(/=+$/g, "").slice(0, 6);

  const core = `POL-${stamp}-${token}`;
  const check = _checksum2(core);

  return `${core}-${check}`;
}

module.exports = {
  generatePolicyNumber,
};
