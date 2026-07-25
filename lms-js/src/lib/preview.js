/**
 * Dev-only "preview mode" - lets the design sample and protected screens render
 * with seed data before any backend/account exists. Enabled only in dev via
 * `VITE_PREVIEW=true`, a `?preview=1` query param, or localStorage.
 * Always disabled in production builds.
 */
import { ROLES } from "@/lib/rbac";

export function isPreviewMode() {
  if (!import.meta.env.DEV) return false;
  if (import.meta.env.VITE_PREVIEW === "true") return true;
  try {
    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      if (params.get("preview") === "1") {
        window.localStorage.setItem("nfsu-preview", "1");
      }
      return window.localStorage.getItem("nfsu-preview") === "1";
    }
  } catch {
    /* ignore */
  }
  return false;
}

export const DEMO_PROFILE = {
  uid: "demo-learner",
  email: "aarav.mehta@nfsu.example",
  displayName: "Aarav Mehta",
  photoURL: null,
  roles: [ROLES.LEARNER, ROLES.OFFLINE_STUDENT],
  campusId: "goa",
};
