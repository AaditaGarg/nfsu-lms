import { useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { landingPathFor } from "@/lib/rbac";

/**
 * Sends a signed-in account to the right home: /admin for admins and staff,
 * /instructor for instructors, /dashboard otherwise.
 *
 * The role lives on the Firestore profile, which arrives a tick after the
 * credential resolves - so the redirect runs from an effect once the profile
 * is loaded, not from the submit handler. A `from` path set by ProtectedRoute
 * wins, so deep links survive the sign-in detour.
 */
export function usePostAuthRedirect() {
  const { isAuthenticated, loading, profile } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from;

  useEffect(() => {
    if (loading || !isAuthenticated || !profile) return;
    navigate(from || landingPathFor(profile), { replace: true });
  }, [loading, isAuthenticated, profile, from, navigate]);
}
