import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { hasAnyRole, hasPermission, landingPathFor } from "@/lib/rbac";
import { Loader2 } from "lucide-react";

/**
 * Gate a route subtree behind authentication and, optionally, roles/permissions.
 * This is a UX gate only - the backend independently enforces access.
 */
export function ProtectedRoute({ roles, permission, redirectTo = "/sign-in" }) {
  const { isAuthenticated, loading, profile, isPreview } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="flex min-h-[60vh] items-center justify-center">
        <Loader2 className="size-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace state={{ from: location.pathname }} />;
  }

  // Dev preview bypasses role/permission gating so every screen is reviewable.
  if (!isPreview) {
    // Bounce to the account's own home rather than always to /dashboard, so an
    // admin who lands on an instructor-only route ends up somewhere useful.
    const home = landingPathFor(profile);
    if (roles && !hasAnyRole(profile, roles)) {
      return <Navigate to={home} replace />;
    }
    if (permission && !hasPermission(profile, permission)) {
      return <Navigate to={home} replace />;
    }
  }

  return <Outlet />;
}
