// src/presentation/routes/reinsurers.routes.js
"use strict";

const express = require("express");

const asyncHandler = require("../../../shared/utils/asyncHandler");

const requestContext = require("../middlewares/requestContext");
const authenticateJwt = require("../middlewares/authenticateJwt");
const requirePermission = require("../middlewares/requirePermission");
const validateRequest = require("../middlewares/validateRequest");

const reinsurersController = require("../controllers/reinsurers.controller");
const reinsurersSchemas = require("../validators/reinsurers.schemas");

const { PERMISSIONS } = require("../../../shared/constants/permissions");

const router = express.Router();

router.use(requestContext);
router.use(authenticateJwt);

router.post(
  "/",
  requirePermission([PERMISSIONS.REINSURER_CREATE]),
  validateRequest(reinsurersSchemas.validateCreateReinsurer),
  asyncHandler(reinsurersController.create),
);

router.get(
  "/",
  requirePermission([PERMISSIONS.REINSURER_READ]),
  validateRequest(reinsurersSchemas.validateListReinsurers),
  asyncHandler(reinsurersController.list),
);

module.exports = router;
