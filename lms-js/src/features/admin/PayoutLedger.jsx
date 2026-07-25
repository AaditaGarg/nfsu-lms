import { useState } from "react";
import { toast } from "sonner";
import { Wallet, Users, CheckCircle2, Banknote } from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog, AlertDialogTrigger, AlertDialogContent, AlertDialogHeader,
  AlertDialogFooter, AlertDialogTitle, AlertDialogDescription, AlertDialogAction, AlertDialogCancel,
} from "@/components/ui/alert-dialog";
import { ADMIN_PAYOUTS } from "@/data/finance";
import { formatMoney } from "@/lib/format";

export function PayoutLedger() {
  const [instructors, setInstructors] = useState(ADMIN_PAYOUTS.instructors);

  const totalOwed = instructors.reduce((s, i) => s + i.outstanding, 0);
  const withDues = instructors.filter((i) => i.outstanding > 0).length;
  const totalPaid = instructors.reduce((s, i) => s + i.paid, 0);

  function recordPayout(id) {
    // Live path: calls the recordPayout Cloud Function (marks earnings paid,
    // writes an audit entry). Here we update the view for the demo.
    setInstructors((list) =>
      list.map((i) => (i.id === id ? { ...i, paid: i.paid + i.outstanding, outstanding: 0 } : i)),
    );
    toast.success("Payout recorded", { description: "Marked outstanding earnings as paid." });
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Finance &amp; Payouts</h1>
        <p className="mt-1 text-muted-foreground">What NFSU owes each instructor, and record payouts.</p>
      </header>

      <div className="grid gap-4 sm:grid-cols-3">
        <StatCard icon={Wallet} label="Total outstanding" value={formatMoney(totalOwed)} tone="gold" hint="Across all instructors" />
        <StatCard icon={Users} label="Instructors with dues" value={withDues} tone="info" />
        <StatCard icon={CheckCircle2} label="Total paid out" value={formatMoney(totalPaid)} tone="success" />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-semibold">Instructor payout ledger</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Instructor</th>
                  <th className="px-5 py-3 text-right font-medium">Share</th>
                  <th className="px-5 py-3 text-right font-medium">Sales</th>
                  <th className="px-5 py-3 text-right font-medium">Earned</th>
                  <th className="px-5 py-3 text-right font-medium">Paid</th>
                  <th className="px-5 py-3 text-right font-medium">Outstanding</th>
                  <th className="px-5 py-3 text-right font-medium">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {instructors.map((i) => (
                  <tr key={i.id} className="hover:bg-accent/50">
                    <td className="px-5 py-3 font-medium">{i.name}<span className="block text-xs font-normal text-muted-foreground">{i.courses} courses</span></td>
                    <td className="px-5 py-3 text-right tabular-nums">{i.sharePct}%</td>
                    <td className="px-5 py-3 text-right tabular-nums">{i.sales}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatMoney(i.earned)}</td>
                    <td className="px-5 py-3 text-right text-muted-foreground tabular-nums">{formatMoney(i.paid)}</td>
                    <td className="px-5 py-3 text-right font-semibold tabular-nums">
                      {i.outstanding > 0 ? (
                        <span className="text-gold-soft-foreground">{formatMoney(i.outstanding)}</span>
                      ) : (
                        <span className="text-muted-foreground">-</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right">
                      {i.outstanding > 0 ? (
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button size="sm"><Banknote className="size-4" /> Record payout</Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Record payout to {i.name}?</AlertDialogTitle>
                              <AlertDialogDescription>
                                This marks {formatMoney(i.outstanding)} of outstanding earnings as paid and records the transaction in the audit log. This cannot be undone.
                              </AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => recordPayout(i.id)}>Confirm payout</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      ) : (
                        <Badge variant="success"><CheckCircle2 className="size-3.5" /> Settled</Badge>
                      )}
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
