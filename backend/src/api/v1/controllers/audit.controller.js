// src/presentation/controllers/audit.controller.js
"use strict";

const listAuditLogsUsecase = require("../../../application/usecases/audit/listAuditLogs.usecase");

function toInt(v, fallback) {
  const n = Number(v);
  return Number.isFinite(n) ? n : fallback;
}

async function list(req, res) {
  const q = req.query || {};
  const result = await listAuditLogsUsecase({
    page: toInt(q.page, 1),
    limit: toInt(q.limit, 20),
    entityType: q.entityType || null,
    entityId: q.entityId || null,
    action: q.action || null,
    performedBy: q.performedBy || null,
    requestId: q.requestId || null,
    from: q.from || null,
    to: q.to || null,
    sortOrder: q.sortOrder || "desc",
  });

  return res.status(200).json({ success: true, data: result });
}

module.exports = {
  list,
};
