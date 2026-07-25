import { useEffect } from "react";
import { useLocation } from "react-router-dom";

/** Reset scroll to top on pathname change (not on query/hash changes). */
export function ScrollToTop() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "instant" in window ? "instant" : "auto" });
  }, [pathname]);
  return null;
}
