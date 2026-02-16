const http = require("http");

const env = require("./config/env");
const logger = require("./infrastructure/logging/logger");
const createApp = require("./app");

const { connectMongo, disconnectMongo } = require("./config/mongo");

let server;

/**
 * Graceful shutdown:
 * - stop accepting new connections
 * - allow in-flight requests to finish
 * - disconnect database
 */
async function shutdown(signal) {
  try {
    logger.warn({ signal }, "Shutdown initiated");

    if (server) {
      await new Promise((resolve) => {
        server.close(() => {
          logger.info("HTTP server closed");
          resolve();
        });
      });
    }

    await disconnectMongo();
    logger.info("MongoDB disconnected");

    logger.info("Shutdown completed cleanly");
    process.exit(0);
  } catch (err) {
    logger.error({ err }, "Shutdown encountered an error");
    process.exit(1);
  }
}

/**
 * Process-level hardening:
 * - If we hit these, something is wrong.
 * - We log with context and exit (or shutdown gracefully when possible).
 */
function registerProcessHandlers() {
  process.on("SIGINT", () => shutdown("SIGINT"));
  process.on("SIGTERM", () => shutdown("SIGTERM"));

  process.on("unhandledRejection", (reason) => {
    logger.fatal({ reason }, "Unhandled Promise rejection");
    // safest: attempt graceful shutdown
    shutdown("unhandledRejection");
  });

  process.on("uncaughtException", (err) => {
    logger.fatal({ err }, "Uncaught exception");
    // cannot trust process state; attempt graceful shutdown
    shutdown("uncaughtException");
  });
}

async function bootstrap() {
  registerProcessHandlers();

  logger.info(
    {
      env: env.NODE_ENV,
      node: process.version,
      pid: process.pid,
    },
    "Bootstrapping service",
  );

  // 1) Connect database first (fail fast)
  await connectMongo();

  // 2) Create app
  const app = createApp();

  // 3) Create server (keep reference for graceful shutdown)
  server = http.createServer(app);

  server.keepAliveTimeout = 30_000; // 30 seconds - tcp connection life
  server.headersTimeout = 70_000; // must be > keepAliveTimeout- slowloris attack

  // 4) Start listening
  await new Promise((resolve) => {
    server.listen(env.PORT, () => resolve());
  });

  logger.info(
    {
      port: env.PORT,
      baseUrl: env.BASE_URL || `http://localhost:${env.PORT}`,
    },
    "Service started",
  );
}

// Start
bootstrap().catch((err) => {
  logger.fatal({ err }, "Fatal error during bootstrap");
  process.exit(1);
});
