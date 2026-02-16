// src/shared/constants/roles.js
"use strict";

const ROLES = Object.freeze({
  UNDERWRITER: "UNDERWRITER",
  CLAIMS_ADJUSTER: "CLAIMS_ADJUSTER",
  REINSURANCE_MANAGER: "REINSURANCE_MANAGER",
  ADMIN: "ADMIN",
  USER: "USER",
});

const ROLE_VALUES = Object.freeze(Object.values(ROLES));

module.exports = {
  ROLES,
  ROLE_VALUES,
};
