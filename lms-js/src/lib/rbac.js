/**
 * Role-Based Access Control (client-side gating only).
 *
 * IMPORTANT: this is for UI affordances. The source of truth for authorization
 * is Firestore Security Rules + Cloud Functions (Admin SDK). Never trust the
 * client for entitlements, grades, money, or certificate issuance.
 *
 * A single account holds additive roles. Staff/sub-admins are scoped via an
 * explicit `permissions` array on their profile.
 */

export const ROLES = {
  LEARNER: "learner",
  OFFLINE_STUDENT: "offlineStudent",
  EVENT_PARTICIPANT: "eventParticipant",
  INSTRUCTOR: "instructor",
  STAFF: "staff",
  ADMIN: "admin",
};

export const PERMISSIONS = {
  // Content
  COURSE_AUTHOR: "course.author",
  COURSE_APPROVE: "course.approve",
  CONTENT_MODERATE: "content.moderate",
  // Assessment
  QUESTION_AUTHOR: "question.author",
  EXAM_MANAGE: "exam.manage",
  GRADE_OVERRIDE: "grade.override",
  // Cohorts
  COHORT_MANAGE: "cohort.manage",
  // Events
  EVENTS_MANAGE: "events.manage",
  EVENTS_JUDGE: "events.judge",
  // Commerce & finance
  FINANCE_VIEW: "finance.view",
  FINANCE_PAYOUT: "finance.payout",
  PRICING_MANAGE: "pricing.manage",
  REFUND_ISSUE: "refund.issue",
  // Platform
  USERS_MANAGE: "users.manage",
  CERTS_MANAGE: "certificates.manage",
  SETTINGS_MANAGE: "settings.manage",
  AUDIT_VIEW: "audit.view",
};

/** Default permission sets granted by holding a role. */
const ROLE_PERMISSIONS = {
  [ROLES.INSTRUCTOR]: [
    PERMISSIONS.COURSE_AUTHOR,
    PERMISSIONS.QUESTION_AUTHOR,
    PERMISSIONS.EXAM_MANAGE,
    PERMISSIONS.COHORT_MANAGE,
    PERMISSIONS.GRADE_OVERRIDE,
    PERMISSIONS.EVENTS_JUDGE,
  ],
  [ROLES.ADMIN]: Object.values(PERMISSIONS),
};

/** Roles that see the instructor workspace. */
export const INSTRUCTOR_ROLES = [ROLES.INSTRUCTOR, ROLES.ADMIN];
/** Roles that see the admin console. */
export const ADMIN_ROLES = [ROLES.STAFF, ROLES.ADMIN];

function rolesOf(profile) {
  if (!profile) return [];
  return Array.isArray(profile.roles) ? profile.roles : [];
}

export function hasRole(profile, role) {
  return rolesOf(profile).includes(role);
}

export function hasAnyRole(profile, roles = []) {
  const owned = rolesOf(profile);
  return roles.some((r) => owned.includes(r));
}

export function isAdmin(profile) {
  return hasRole(profile, ROLES.ADMIN);
}

/**
 * Effective permissions = admin superset, OR role-granted defaults, OR
 * explicit staff `permissions` scoping.
 */
export function effectivePermissions(profile) {
  if (!profile) return new Set();
  if (isAdmin(profile)) return new Set(Object.values(PERMISSIONS));
  const set = new Set();
  for (const role of rolesOf(profile)) {
    for (const p of ROLE_PERMISSIONS[role] || []) set.add(p);
  }
  for (const p of profile.permissions || []) set.add(p);
  return set;
}

export function hasPermission(profile, permission) {
  return effectivePermissions(profile).has(permission);
}

/**
 * Home screen for an account, by role. Used after sign-in and whenever a guard
 * turns someone away from a route they cannot see. Admin is tested first
 * because it also belongs to INSTRUCTOR_ROLES.
 */
export function landingPathFor(profile) {
  if (hasAnyRole(profile, ADMIN_ROLES)) return "/admin";
  if (hasRole(profile, ROLES.INSTRUCTOR)) return "/instructor";
  return "/dashboard";
}

/** Human-readable label for a role. */
export const ROLE_LABELS = {
  [ROLES.LEARNER]: "Learner",
  [ROLES.OFFLINE_STUDENT]: "On-campus Student",
  [ROLES.EVENT_PARTICIPANT]: "Event Participant",
  [ROLES.INSTRUCTOR]: "Instructor",
  [ROLES.STAFF]: "Staff",
  [ROLES.ADMIN]: "Administrator",
};
