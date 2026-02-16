// src/presentation/routes/auth.routes.js
"use strict";

const express = require("express");

const asyncHandler = require("../../../shared/utils/asyncHandler");

const requestContext = require("../middlewares/requestContext");
const authenticateJwt = require("../middlewares/authenticateJwt");
const validateRequest = require("../middlewares/validateRequest");

const authController = require("../controllers/auth.controller");
const authSchemas = require("../validators/auth.schemas");

const router = express.Router();

router.use(requestContext);

router.post(
  "/login",
  validateRequest(authSchemas.validateLogin),
  asyncHandler(authController.login),
);

router.post(
  "/refresh",
  validateRequest(authSchemas.validateRefresh),
  asyncHandler(authController.refresh),
);

router.post(
  "/logout",
  authenticateJwt,
  validateRequest(authSchemas.validateLogout),
  asyncHandler(authController.logout),
);

module.exports = router;
