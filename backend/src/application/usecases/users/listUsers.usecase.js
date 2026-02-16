// src/application/usecases/users/listUsers.usecase.js
"use strict";

const ValidationError = require("../../../shared/errors/ValidationError");

const UserRepository = require("../../../infrastructure/db/repositories/UserRepository");
const { ROLE_VALUES } = require("../../../shared/constants/roles");

/**
 * Usecase: List Users
 * - Pagination + filters
 * - Returns safe user objects (no passwordHash)
 *
 * Filters:
 * - status: ACTIVE/INACTIVE
 * - role: one of ROLE_VALUES
 * - q: fuzzy search by username/email (repository decides implementation)
 */
module.exports = async function listUsersUsecase({
  page = 1,
  limit = 20,
  status = null,
  role = null,
  q = null,
  sortBy = "createdAt",
  sortOrder = "desc",
  includeDeleted = false,
} = {}) {
  const p = Number(page);
  const l = Number(limit);

  if (!Number.isInteger(p) || p < 1)
    throw new ValidationError({
      code: "INVALID_PAGE",
      message: "page must be >= 1",
    });
  if (!Number.isInteger(l) || l < 1 || l > 100)
    throw new ValidationError({
      code: "INVALID_LIMIT",
      message: "limit must be 1..100",
    });

  if (status && !["ACTIVE", "INACTIVE"].includes(status)) {
    throw new ValidationError({
      code: "INVALID_STATUS",
      message: "status must be ACTIVE or INACTIVE",
    });
  }
  if (role && !ROLE_VALUES.includes(String(role).toUpperCase())) {
    throw new ValidationError({
      code: "INVALID_ROLE",
      message: `role must be one of: ${ROLE_VALUES.join(", ")}`,
    });
  }

  const sort = {};
  sort[String(sortBy || "createdAt")] =
    String(sortOrder).toLowerCase() === "asc" ? 1 : -1;

  const result = await UserRepository.list({
    page: p,
    limit: l,
    filters: {
      ...(status ? { status } : {}),
      ...(role ? { role: String(role).toUpperCase() } : {}),
      ...(q ? { q: String(q).trim() } : {}),
    },
    sort,
    includeDeleted,
  });

  // Ensure passwordHash is never exposed even if repository returns raw docs
  const items = (result.items || []).map((u) => {
    const obj = u?.toObject?.() ? u.toObject() : { ...u };
    delete obj.passwordHash;
    return obj;
  });

  return {
    items,
    page: result.page ?? p,
    limit: result.limit ?? l,
    total: result.total ?? items.length,
    totalPages:
      result.totalPages ?? Math.ceil((result.total ?? items.length) / l),
    meta: {
      status,
      role: role ? String(role).toUpperCase() : null,
      q: q ? String(q).trim() : null,
      sortBy: String(sortBy || "createdAt"),
      sortOrder: sort[String(sortBy || "createdAt")] === 1 ? "asc" : "desc",
      includeDeleted: Boolean(includeDeleted),
    },
  };
};
