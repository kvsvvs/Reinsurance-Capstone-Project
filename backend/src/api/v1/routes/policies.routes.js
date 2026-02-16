// src/presentation/routes/policies.routes.js
"use strict";

const express = require("express");

const asyncHandler = require("../../../shared/utils/asyncHandler");

const requestContext = require("../middlewares/requestContext");
const authenticateJwt = require("../middlewares/authenticateJwt");
const requirePermission = require("../middlewares/requirePermission");
const validateRequest = require("../middlewares/validateRequest");

const policiesController = require("../controllers/policies.controller");
const policiesSchemas = require("../validators/policies.schemas");

const { PERMISSIONS } = require("../../../shared/constants/permissions");

const router = express.Router();

router.use(requestContext);
router.use(authenticateJwt);

router.get(
  "/",
  requirePermission([PERMISSIONS.POLICY_READ]),
  validateRequest(policiesSchemas.validateListPolicies),
  asyncHandler(policiesController.list),
);

router.post(
  "/",
  requirePermission([PERMISSIONS.POLICY_CREATE]),
  validateRequest(policiesSchemas.validateCreateDraftPolicy),
  asyncHandler(policiesController.createDraft),
);

router.patch(
  "/:policyId",
  requirePermission([PERMISSIONS.POLICY_UPDATE_DRAFT]),
  validateRequest(policiesSchemas.validateUpdateDraftPolicy),
  asyncHandler(policiesController.updateDraft),
);

router.post(
  "/:policyId/submit",
  requirePermission([PERMISSIONS.POLICY_SUBMIT]),
  validateRequest(policiesSchemas.validateSubmitPolicy),
  asyncHandler(policiesController.submit),
);

router.post(
  "/:policyId/approve",
  requirePermission([PERMISSIONS.POLICY_APPROVE]),
  validateRequest(policiesSchemas.validateApprovePolicy),
  asyncHandler(policiesController.approve),
);

router.post(
  "/:policyId/reject",
  requirePermission([PERMISSIONS.POLICY_APPROVE]),
  validateRequest(policiesSchemas.validateRejectPolicy),
  asyncHandler(policiesController.reject),
);

router.post(
  "/:policyId/endorse",
  requirePermission([PERMISSIONS.POLICY_ENDORSE]),
  validateRequest(policiesSchemas.validateEndorsePolicy),
  asyncHandler(policiesController.endorse),
);

router.get(
  "/:policyId",
  requirePermission([PERMISSIONS.POLICY_READ]),
  validateRequest(policiesSchemas.validateGetPolicyDetails),
  asyncHandler(policiesController.getDetails),
);

module.exports = router;
