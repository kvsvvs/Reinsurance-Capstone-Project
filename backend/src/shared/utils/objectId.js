// src/shared/utils/objectId.js
"use strict";

const mongoose = require("mongoose");

function isValidObjectId(value) {
  // mongoose.isValidObjectId handles strings and ObjectId instances
  return mongoose.isValidObjectId(value);
}

function toObjectId(value) {
  if (!isValidObjectId(value)) return null;
  return new mongoose.Types.ObjectId(value);
}

function assertObjectId(value, label = "id") {
  if (!isValidObjectId(value)) {
    throw new TypeError(`${label} must be a valid ObjectId`);
  }
}

module.exports = {
  isValidObjectId,
  toObjectId,
  assertObjectId,
};
