// src/presentation/routes/audit.routes.js
"use strict";

const express = require("express");

const asyncHandler = require("../../../shared/utils/asyncHandler");

const requestContext = require("../middlewares/requestContext");
const authenticateJwt = require("../middlewares/authenticateJwt");
const requirePermission = require("../middlewares/requirePermission");

const auditController = require("../controllers/audit.controller");

const { PERMISSIONS } = require("../../../shared/constants/permissions");

const router = express.Router();

router.use(requestContext);
router.use(authenticateJwt);

router.get(
  "/",
  requirePermission([PERMISSIONS.AUDIT_READ]),
  asyncHandler(auditController.list),
);

module.exports = router;
