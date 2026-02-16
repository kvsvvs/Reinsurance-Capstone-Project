// src/presentation/routes/index.routes.js
"use strict";

const express = require("express");

const authRoutes = require("./auth.routes");
const usersRoutes = require("./users.routes");
const policiesRoutes = require("./policies.routes");
const claimsRoutes = require("./claims.routes");
const reinsurersRoutes = require("./reinsurers.routes");
const treatiesRoutes = require("./treaties.routes");
const reinsuranceRoutes = require("./reinsurance.routes");
const dashboardRoutes = require("./dashboard.routes");
const auditRoutes = require("./audit.routes");

const router = express.Router();

router.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: "ok",
      service: "insurance-reinsurance-backend",
      timestamp: new Date().toISOString(),
    },
  });
});

router.use("/auth", authRoutes);
router.use("/users", usersRoutes);
router.use("/policies", policiesRoutes);
router.use("/claims", claimsRoutes);
router.use("/reinsurers", reinsurersRoutes);
router.use("/treaties", treatiesRoutes);
router.use("/reinsurance", reinsuranceRoutes);
router.use("/dashboard", dashboardRoutes);
router.use("/audit", auditRoutes);

module.exports = router;
