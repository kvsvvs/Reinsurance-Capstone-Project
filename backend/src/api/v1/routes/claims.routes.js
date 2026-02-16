// src/presentation/routes/claims.routes.js
"use strict";

const express = require("express");

const asyncHandler = require("../../../shared/utils/asyncHandler");

const requestContext = require("../middlewares/requestContext");
const authenticateJwt = require("../middlewares/authenticateJwt");
const requirePermission = require("../middlewares/requirePermission");
const validateRequest = require("../middlewares/validateRequest");

const claimsController = require("../controllers/claims.controller");
const claimsSchemas = require("../validators/claims.schemas");

const { PERMISSIONS } = require("../../../shared/constants/permissions");

const router = express.Router();

router.use(requestContext);
router.use(authenticateJwt);

router.get(
  "/",
  requirePermission([PERMISSIONS.CLAIM_READ]),
  validateRequest(claimsSchemas.validateListClaims),
  asyncHandler(claimsController.list),
);

router.post(
  "/",
  requirePermission([PERMISSIONS.CLAIM_CREATE]),
  validateRequest(claimsSchemas.validateSubmitClaim),
  asyncHandler(claimsController.submit),
);

router.post(
  "/:claimId/review",
  requirePermission([PERMISSIONS.CLAIM_REVIEW]),
  validateRequest(claimsSchemas.validateReviewClaim),
  asyncHandler(claimsController.review),
);

router.post(
  "/:claimId/approve",
  requirePermission([PERMISSIONS.CLAIM_APPROVE]),
  validateRequest(claimsSchemas.validateApproveClaim),
  asyncHandler(claimsController.approve),
);

router.post(
  "/:claimId/reject",
  requirePermission([PERMISSIONS.CLAIM_APPROVE]),
  validateRequest(claimsSchemas.validateRejectClaim),
  asyncHandler(claimsController.reject),
);

router.post(
  "/:claimId/settle",
  requirePermission([PERMISSIONS.CLAIM_SETTLE]),
  validateRequest(claimsSchemas.validateSettleClaim),
  asyncHandler(claimsController.settle),
);

router.get(
  "/:claimId",
  requirePermission([PERMISSIONS.CLAIM_READ]),
  asyncHandler(claimsController.getDetails),
);

module.exports = router;
