import { useEffect, useState } from "react";
import { Loader2 } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { bootstrapAppData } from "@/lib/appData";

/**
 * Loads the dataset from Firestore (seeding it on first run) and hydrates the
 * app's caches before rendering. On failure it degrades gracefully to the local
 * seed/cache so the UI still works offline.
 */
export function DataBootstrap({ children }) {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    let active = true;
    bootstrapAppData()
      .catch((err) => console.warn("NFSU LMS: data bootstrap failed, using local cache.", err))
      .finally(() => active && setReady(true));
    return () => { active = false; };
  }, []);

  if (ready) return children;

  return (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-background">
      <Logo size={40} />
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="size-4 animate-spin" /> Loading your campus…
      </div>
    </div>
  );
}
