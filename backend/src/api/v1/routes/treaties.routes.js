// src/presentation/routes/treaties.routes.js
"use strict";

const express = require("express");

const asyncHandler = require("../../../shared/utils/asyncHandler");

const requestContext = require("../middlewares/requestContext");
const authenticateJwt = require("../middlewares/authenticateJwt");
const requirePermission = require("../middlewares/requirePermission");
const validateRequest = require("../middlewares/validateRequest");

const treatiesController = require("../controllers/treaties.controller");
const treatiesSchemas = require("../validators/treaties.schemas");

const { PERMISSIONS } = require("../../../shared/constants/permissions");

const router = express.Router();

router.use(requestContext);
router.use(authenticateJwt);

router.post(
  "/",
  requirePermission([PERMISSIONS.TREATY_CREATE]),
  validateRequest(treatiesSchemas.validateCreateTreaty),
  asyncHandler(treatiesController.create),
);

router.patch(
  "/:treatyId",
  requirePermission([PERMISSIONS.TREATY_UPDATE]),
  validateRequest(treatiesSchemas.validateUpdateTreaty),
  asyncHandler(treatiesController.update),
);

router.get(
  "/",
  requirePermission([PERMISSIONS.TREATY_READ]),
  validateRequest(treatiesSchemas.validateListTreaties),
  asyncHandler(treatiesController.list),
);

module.exports = router;
