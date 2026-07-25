import { useMemo, useState } from "react";
import { Search, ScrollText } from "lucide-react";
import { AUDIT_LOG } from "@/data/adminSeed";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";

export function AuditLog() {
  const [query, setQuery] = useState("");
  const results = useMemo(
    () => AUDIT_LOG.filter((a) => !query || `${a.action} ${a.target} ${a.actor}`.toLowerCase().includes(query.toLowerCase())),
    [query],
  );

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Audit Log</h1>
        <p className="mt-1 text-muted-foreground">An immutable trail of every sensitive action.</p>
      </header>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search actions, targets or actors" className="pl-9" />
      </div>

      <Card>
        <CardContent className="p-0">
          <ul className="divide-y divide-border">
            {results.map((a) => (
              <li key={a.id} className="flex items-center gap-4 px-5 py-3.5">
                <span className="flex size-9 shrink-0 items-center justify-center rounded-md bg-secondary text-primary"><ScrollText className="size-4" /></span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono">{a.action}</Badge>
                    <span className="truncate text-sm">{a.target}</span>
                  </div>
                  <p className="mt-0.5 text-xs text-muted-foreground">by {a.actor}</p>
                </div>
                <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{a.at}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  );
}
