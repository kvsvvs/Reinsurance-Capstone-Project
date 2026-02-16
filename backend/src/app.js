const express = require("express");
const helmet = require("helmet");
const compression = require("compression");
const cors = require("cors");

const env = require("./config/env");
const corsOptions = require("./config/cors");
const rateLimiter = require("./config/rateLimit");

const httpLogger = require("./infrastructure/logging/httpLogger");
const logger = require("./infrastructure/logging/logger");

const requestContext = require("./api/v1/middlewares/requestContext");
const notFound = require("./api/v1/middlewares/notFound");
const errorHandler = require("./api/v1/middlewares/errorHandler");

const v1Routes = require("./api/v1/routes/index.routes");

function createApp() {
  const app = express();

  app.set("trust proxy", 1);

  // --- Core request context (requestId, timing, user context placeholder) ---
  app.use(requestContext);

  // --- Access logs (structured) ---
  app.use(httpLogger);

  // --- Security headers ---
  app.use(
    helmet({
      crossOriginResourcePolicy: { policy: "cross-origin" }, // allows serving images/resources if needed
    }),
  );

  // --- Compression ---
  app.use(compression());

  // --- CORS ---
  app.use(cors(corsOptions));

  // --- Rate limiting (global default) ---
  app.use(rateLimiter);

  // --- Body parsing ---
  app.use(express.json({ limit: "1mb" }));
  app.use(express.urlencoded({ extended: true, limit: "1mb" }));

  // --- Health check
  app.get("/health", (req, res) => {
    res.status(200).json({
      success: true,
      message: "OK",
      data: {
        service: "insurance-reinsurance-backend",
        env: env.NODE_ENV,
        uptimeSeconds: Math.floor(process.uptime()),
      },
      requestId: req.requestId,
    });
  });

  // --- API routes ---
  app.use("/api/v1", v1Routes);

  // --- 404 ---
  app.use(notFound);

  // --- Central error handler ---
  app.use(errorHandler);

  logger.info(
    {
      env: env.NODE_ENV,
      node: process.version,
    },
    "Express app initialized",
  );

  return app;
}

module.exports = createApp;
