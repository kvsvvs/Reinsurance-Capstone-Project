// src/infrastructure/db/mongoose.js
"use strict";

const mongoose = require("mongoose");

const DEFAULT_TO_JSON_TRANSFORM = (doc, ret) => {
  // Normalize id
  ret.id = ret._id?.toString?.() ?? ret._id;
  delete ret._id;

  // Remove internal fields
  delete ret.__v;

  return ret;
};

function applyBaseSchemaOptions(schema) {
  schema.set("timestamps", true);

  schema.set("toJSON", {
    virtuals: true,
    versionKey: false,
    transform: DEFAULT_TO_JSON_TRANSFORM,
  });

  schema.set("toObject", {
    virtuals: true,
    versionKey: false,
    transform: DEFAULT_TO_JSON_TRANSFORM,
  });
}

function applySoftDelete(schema) {
  if (schema.path("isDeleted")) return;

  schema.add({
    isDeleted: { type: Boolean, default: false, index: true },
    deletedAt: { type: Date, default: null },
    deletedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
    },
  });
}

function applyActorFields(schema) {
  if (schema.path("createdBy")) return;

  schema.add({
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
    updatedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      default: null,
      index: true,
    },
  });
}

module.exports = {
  mongoose,
  applyBaseSchemaOptions,
  applySoftDelete,
  applyActorFields,
};
