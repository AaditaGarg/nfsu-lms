import { Wallet, TrendingUp, Clock, ShoppingBag, Download } from "lucide-react";
import { toast } from "sonner";
import { StatCard } from "@/components/dashboard/StatCard";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { INSTRUCTOR_EARNINGS, earningsSummary } from "@/data/finance";
import { formatMoney } from "@/lib/format";

export function InstructorEarnings() {
  const { instructor, entries } = INSTRUCTOR_EARNINGS;
  const summary = earningsSummary(entries);

  function exportCsv() {
    const header = ["Date", "Course", "Buyer", "Gross", "Fee", "Net", "Share%", "Earning", "Status"];
    const rows = entries.map((e) => [e.date, e.courseTitle, e.buyer, e.gross, e.fee, e.net, e.sharePct, e.earning, e.status]);
    const csv = [header, ...rows].map((r) => r.join(",")).join("\n");
    const blob = new Blob([csv], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "nfsu-earnings.csv";
    a.click();
    URL.revokeObjectURL(url);
    toast.success("Statement exported");
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Earnings</h1>
          <p className="mt-1 text-muted-foreground">Your revenue share is {instructor.sharePct}% of net sales.</p>
        </div>
        <Button variant="outline" onClick={exportCsv}><Download className="size-4" /> Export CSV</Button>
      </header>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard icon={TrendingUp} label="Total earned" value={formatMoney(summary.earned)} hint="All time" />
        <StatCard icon={Wallet} label="Paid out" value={formatMoney(summary.paid)} tone="success" />
        <StatCard icon={Clock} label="Outstanding" value={formatMoney(summary.outstanding)} tone="gold" hint="Owed to you" />
        <StatCard icon={ShoppingBag} label="Sales" value={summary.sales} tone="info" />
      </div>

      <Card>
        <CardContent className="p-0">
          <div className="border-b border-border px-5 py-3">
            <h2 className="text-sm font-semibold">Transaction ledger</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Date</th>
                  <th className="px-5 py-3 font-medium">Course</th>
                  <th className="px-5 py-3 font-medium">Buyer</th>
                  <th className="px-5 py-3 text-right font-medium">Gross</th>
                  <th className="px-5 py-3 text-right font-medium">Net</th>
                  <th className="px-5 py-3 text-right font-medium">Your earning</th>
                  <th className="px-5 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {entries.map((e) => (
                  <tr key={e.id} className="hover:bg-accent/50">
                    <td className="whitespace-nowrap px-5 py-3 text-muted-foreground tabular-nums">{e.date}</td>
                    <td className="px-5 py-3">{e.courseTitle}</td>
                    <td className="px-5 py-3 font-mono text-xs text-muted-foreground">{e.buyer}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatMoney(e.gross)}</td>
                    <td className="px-5 py-3 text-right text-muted-foreground tabular-nums">{formatMoney(e.net)}</td>
                    <td className="px-5 py-3 text-right font-medium tabular-nums">{formatMoney(e.earning)}</td>
                    <td className="px-5 py-3">
                      <Badge variant={e.status === "paid" ? "success" : "warning"}>{e.status}</Badge>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </CardContent>
      </Card>

      <p className="text-xs text-muted-foreground">
        Earnings are computed net of gateway fees and applicable taxes. Refunds post reversing entries automatically, keeping your outstanding balance accurate.
      </p>
    </div>
  );
}
