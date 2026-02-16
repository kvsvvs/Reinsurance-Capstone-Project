// src/presentation/routes/users.routes.js
"use strict";

const express = require("express");

const asyncHandler = require("../../../shared/utils/asyncHandler");

const requestContext = require("../middlewares/requestContext");
const authenticateJwt = require("../middlewares/authenticateJwt");
const requirePermission = require("../middlewares/requirePermission");
const validateRequest = require("../middlewares/validateRequest");

const usersController = require("../controllers/users.controller");
const usersSchemas = require("../validators/users.schemas");

const { PERMISSIONS } = require("../../../shared/constants/permissions");

const router = express.Router();

router.use(requestContext);
router.use(authenticateJwt);


router.post(
  "/",
  requirePermission([PERMISSIONS.USER_CREATE]),
  validateRequest(usersSchemas.validateCreateUser),
  asyncHandler(usersController.createUser),
);


router.get(
  "/",
  requirePermission([PERMISSIONS.USER_LIST]),
  validateRequest(usersSchemas.validateListUsers),
  asyncHandler(usersController.listUsers),
);


router.patch(
  "/:userId/status",
  requirePermission([PERMISSIONS.USER_UPDATE]),
  validateRequest(usersSchemas.validateUpdateUserStatus),
  asyncHandler(usersController.updateUserStatus),
);


router.patch(
  "/:userId/permissions",
  requirePermission([PERMISSIONS.USER_UPDATE]),
  validateRequest(usersSchemas.validateUpdateUserPermissions),
  asyncHandler(usersController.updateUserPermissions),
);

module.exports = router;
