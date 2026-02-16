// src/presentation/middlewares/authenticateJwt.js
"use strict";

const AuthError = require("../../../shared/errors/AuthError");
const tokenService = require("../../../application/services/token.service");

module.exports = function authenticateJwt(req, _res, next) {
  const authHeader = req.headers.authorization || "";
  const [scheme, token] = authHeader.split(" ");

  if (scheme !== "Bearer" || !token) {
    return next(
      new AuthError({
        code: "UNAUTHORIZED",
        message: "Missing or invalid Authorization header",
      }),
    );
  }

  try {
    const claims = tokenService.verifyAccessToken(token);

    req.user = {
      id: claims.userId,
      role: claims.role,
      permissions: Array.isArray(claims.permissions) ? claims.permissions : [],
      tokenClaims: claims,
    };

    return next();
  } catch (err) {
    return next(
      new AuthError({
        code: "UNAUTHORIZED",
        message: "Invalid or expired access token",
      }),
    );
  }
};
