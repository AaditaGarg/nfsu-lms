/** Append an immutable audit-log entry for a sensitive action. */
const { db, FieldValue } = require("./admin");

async function recordAudit({ actorUid, action, target, meta }) {
  await db.collection("auditLogs").add({
    actorUid: actorUid || null,
    action,
    target: target || null,
    meta: meta || {},
    at: FieldValue.serverTimestamp(),
  });
}

module.exports = { recordAudit };
