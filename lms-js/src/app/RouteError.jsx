import { Link, useRouteError, isRouteErrorResponse } from "react-router-dom";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";

export function RouteError() {
  const error = useRouteError();
  const status = isRouteErrorResponse(error) ? error.status : null;

  return (
    <div className="mx-auto flex min-h-dvh max-w-md flex-col items-center justify-center px-4 text-center">
      <span className="flex size-12 items-center justify-center rounded-xl bg-destructive-soft text-destructive">
        <AlertTriangle className="size-6" />
      </span>
      <h1 className="mt-5 font-display text-2xl font-semibold tracking-tight">
        {status === 404 ? "Page not found" : "Something went wrong"}
      </h1>
      <p className="mt-2 text-muted-foreground">
        {isRouteErrorResponse(error)
          ? error.statusText || "The page could not be loaded."
          : "An unexpected error occurred while loading this page."}
      </p>
      <Button asChild className="mt-6"><Link to="/">Back to home</Link></Button>
    </div>
  );
}
