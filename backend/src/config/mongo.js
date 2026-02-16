"use strict";

const mongoose = require("mongoose");
const env = require("./env");

const logger = require("../infrastructure/logging/logger");

let isConnected = false;

function attachMongooseEventHandlers() {
  // Avoid duplicate handlers in tests/hot reloads
  if (mongoose.connection.__handlersAttached) return;
  mongoose.connection.__handlersAttached = true;

  mongoose.connection.on("connected", () => {
    isConnected = true;
    logger.info({ db: env.MONGO_DB_NAME }, "MongoDB connected");
  });

  mongoose.connection.on("disconnected", () => {
    isConnected = false;
    logger.warn("MongoDB disconnected");
  });

  mongoose.connection.on("reconnected", () => {
    isConnected = true;
    logger.info("MongoDB reconnected");
  });

  mongoose.connection.on("error", (err) => {
    logger.error({ err }, "MongoDB connection error");
  });
}

async function connectMongo() {
  attachMongooseEventHandlers();

  if (isConnected) {
    logger.debug("MongoDB connect skipped (already connected)");
    return;
  }

  mongoose.set("strictQuery", true);

  const uri = env.MONGO_URI;

  const options = {
    dbName: env.MONGO_DB_NAME,
    autoIndex: !env.IS_PROD, // avoid index builds at runtime in prod unless you explicitly want it
    serverSelectionTimeoutMS: 10_000,
    socketTimeoutMS: 45_000,
    maxPoolSize: env.IS_TEST ? 5 : 20,
    minPoolSize: env.IS_PROD ? 5 : 0,
  };

  logger.info(
    {
      dbName: options.dbName,
      maxPoolSize: options.maxPoolSize,
      autoIndex: options.autoIndex,
    },
    "Connecting to MongoDB",
  );

  await mongoose.connect(uri, options);

  // Health check: ensure connection is truly ready
  if (mongoose.connection.readyState !== 1) {
    throw new Error("MongoDB connection not ready after connect()");
  }
}

async function disconnectMongo() {
  if (!isConnected && mongoose.connection.readyState === 0) return;

  logger.info("Disconnecting MongoDB");
  await mongoose.disconnect();
  isConnected = false;
}

module.exports = { connectMongo, disconnectMongo };
