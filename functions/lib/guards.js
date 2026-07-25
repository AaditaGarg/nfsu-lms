/** Auth/permission guards for callable functions. */
const { HttpsError } = require("firebase-functions/v2/https");

function assertAuth(request) {
  if (!request.auth) {
    throw new HttpsError("unauthenticated", "You must be signed in.");
  }
  return request.auth;
}

function roles(request) {
  const r = request.auth?.token?.roles;
  return Array.isArray(r) ? r : [];
}

function isAdmin(request) {
  return request.auth?.token?.admin === true;
}

function assertAdmin(request) {
  assertAuth(request);
  if (!isAdmin(request)) {
    throw new HttpsError("permission-denied", "Administrator access required.");
  }
}

function assertRole(request, role) {
  assertAuth(request);
  if (!isAdmin(request) && !roles(request).includes(role)) {
    throw new HttpsError("permission-denied", `Requires role: ${role}.`);
  }
}

module.exports = { assertAuth, assertAdmin, assertRole, isAdmin, roles };
