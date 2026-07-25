import { useMemo, useState } from "react";
import { toast } from "sonner";
import { Search, ShieldCheck, Ban, RotateCcw } from "lucide-react";
import { ROLES, ROLE_LABELS } from "@/lib/rbac";
import { USERS } from "@/data/adminSeed";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Checkbox } from "@/components/ui/checkbox";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { initials } from "@/lib/utils";

export function UserManagement() {
  const [users, setUsers] = useState(USERS);
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState(null);
  const [draftRoles, setDraftRoles] = useState([]);

  const results = useMemo(
    () => users.filter((u) => !query || u.name.toLowerCase().includes(query.toLowerCase()) || u.email.toLowerCase().includes(query.toLowerCase())),
    [users, query],
  );

  function openEdit(u) { setEditing(u); setDraftRoles(u.roles); }
  function saveRoles() {
    // Live: calls the setUserRole Cloud Function (sets custom claims + audit).
    setUsers((list) => list.map((u) => (u.uid === editing.uid ? { ...u, roles: draftRoles } : u)));
    toast.success("Roles updated", { description: `${editing.name} · ${draftRoles.map((r) => ROLE_LABELS[r]).join(", ")}` });
    setEditing(null);
  }
  function toggleSuspend(uid) {
    setUsers((list) => list.map((u) => (u.uid === uid ? { ...u, status: u.status === "active" ? "suspended" : "active" } : u)));
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Users &amp; Roles</h1>
        <p className="mt-1 text-muted-foreground">Manage accounts and role-based access. Roles are additive.</p>
      </header>

      <div className="relative max-w-sm">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search users" className="pl-9" />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3 font-medium">User</th>
                  <th className="px-5 py-3 font-medium">Roles</th>
                  <th className="px-5 py-3 font-medium">Campus</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {results.map((u) => (
                  <tr key={u.uid} className="hover:bg-accent/40">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-8"><AvatarFallback>{initials(u.name)}</AvatarFallback></Avatar>
                        <div>
                          <p className="font-medium">{u.name}</p>
                          <p className="text-xs text-muted-foreground">{u.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {u.roles.map((r) => <Badge key={r} variant="secondary">{ROLE_LABELS[r]}</Badge>)}
                      </div>
                    </td>
                    <td className="px-5 py-3 text-muted-foreground">{u.campus}</td>
                    <td className="px-5 py-3"><Badge variant={u.status === "active" ? "success" : "destructive"}>{u.status}</Badge></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="sm" onClick={() => openEdit(u)}><ShieldCheck className="size-4" /> Roles</Button>
                        <Button variant="ghost" size="icon" onClick={() => toggleSuspend(u.uid)} aria-label="Toggle suspend">
                          {u.status === "active" ? <Ban className="size-4 text-destructive" /> : <RotateCcw className="size-4 text-success" />}
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <Dialog open={Boolean(editing)} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit roles - {editing?.name}</DialogTitle>
          </DialogHeader>
          <div className="space-y-2.5">
            {Object.values(ROLES).map((role) => (
              <label key={role} className="flex items-center gap-3 rounded-md border border-border p-2.5 text-sm">
                <Checkbox
                  checked={draftRoles.includes(role)}
                  onCheckedChange={(v) => setDraftRoles((r) => (v ? [...new Set([...r, role])] : r.filter((x) => x !== role)))}
                />
                {ROLE_LABELS[role]}
                {role === ROLES.ADMIN && <Badge variant="destructive" className="ml-auto">Full access</Badge>}
              </label>
            ))}
          </div>
          <DialogFooter>
            <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
            <Button onClick={saveRoles}>Save roles</Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
