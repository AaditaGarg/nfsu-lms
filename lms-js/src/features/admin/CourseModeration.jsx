import { useState } from "react";
import { toast } from "sonner";
import { Check, X, Eye } from "lucide-react";
import { PENDING_COURSES } from "@/data/adminSeed";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { formatMoney, formatDate } from "@/lib/format";

const VARIANT = { in_review: "warning", draft: "secondary", published: "success", rejected: "destructive" };

export function CourseModeration() {
  const [courses, setCourses] = useState(PENDING_COURSES);

  function setStatus(id, status, verb) {
    setCourses((list) => list.map((c) => (c.id === id ? { ...c, status } : c)));
    toast.success(`Course ${verb}`);
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Course Management</h1>
        <p className="mt-1 text-muted-foreground">Review, approve, publish and moderate the catalog.</p>
      </header>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Course</th>
                  <th className="px-5 py-3 font-medium">Instructor</th>
                  <th className="px-5 py-3 font-medium">Category</th>
                  <th className="px-5 py-3 text-right font-medium">Price</th>
                  <th className="px-5 py-3 font-medium">Submitted</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                  <th className="px-5 py-3 text-right font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {courses.map((c) => (
                  <tr key={c.id} className="hover:bg-accent/40">
                    <td className="px-5 py-3"><p className="font-medium">{c.title}</p><p className="text-xs text-muted-foreground">{c.lectures} lectures</p></td>
                    <td className="px-5 py-3 text-muted-foreground">{c.instructor}</td>
                    <td className="px-5 py-3 text-muted-foreground">{c.category}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatMoney(c.price)}</td>
                    <td className="px-5 py-3 text-muted-foreground tabular-nums">{formatDate(c.submittedAt)}</td>
                    <td className="px-5 py-3"><Badge variant={VARIANT[c.status]}>{c.status.replace("_", " ")}</Badge></td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        {c.status === "in_review" ? (
                          <>
                            <Button size="sm" onClick={() => setStatus(c.id, "published", "published")}><Check className="size-4" /> Approve</Button>
                            <Button variant="ghost" size="icon" onClick={() => setStatus(c.id, "rejected", "rejected")} aria-label="Reject"><X className="size-4 text-destructive" /></Button>
                          </>
                        ) : (
                          <Button variant="ghost" size="sm"><Eye className="size-4" /> View</Button>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
