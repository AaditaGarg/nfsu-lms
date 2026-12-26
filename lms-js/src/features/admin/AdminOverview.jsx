import { Link } from "react-router-dom";
import {
  IndianRupee, Users, BookOpen, Award, Wallet, ClipboardCheck, ArrowRight,
} from "lucide-react";
import { StatCard } from "@/components/dashboard/StatCard";
import { LineChart, DonutChart } from "@/components/charts/Charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ADMIN_STATS, REVENUE_TREND, CATEGORY_SPLIT, AUDIT_LOG, PENDING_COURSES } from "@/data/adminSeed";
import { formatMoney, formatCompact } from "@/lib/format";

export function AdminOverview() {
  const pending = PENDING_COURSES.filter((c) => c.status === "in_review");
  return (
    <div className="space-y-8">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Admin Overview</h1>
        <p className="mt-1 text-muted-foreground">NFSU Pune Campus · platform health at a glance.</p>
      </header>

      {/* Six across only from 2xl up - at xl the cards get too narrow for a
          full currency figure. */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-6">
        <StatCard icon={IndianRupee} label="Revenue" value={formatMoney(ADMIN_STATS.revenue)} hint="All time" />
        <StatCard icon={Users} label="Enrolments" value={formatCompact(ADMIN_STATS.enrollments)} tone="info" />
        <StatCard icon={BookOpen} label="Active courses" value={ADMIN_STATS.activeCourses} />
        <StatCard icon={Award} label="Certificates" value={formatCompact(ADMIN_STATS.certsIssued)} tone="gold" />
        <StatCard icon={Wallet} label="Instructor dues" value={formatMoney(ADMIN_STATS.outstandingDues)} tone="success" />
        <StatCard icon={ClipboardCheck} label="Pending reviews" value={ADMIN_STATS.pendingReviews} tone="info" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.6fr_1fr]">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Revenue trend</CardTitle>
            <Badge variant="success">+38% MoM</Badge>
          </CardHeader>
          <CardContent>
            <LineChart data={REVENUE_TREND} format={(n) => `${Math.round(n / 100000)}L`} />
          </CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Enrolments by domain</CardTitle></CardHeader>
          <CardContent className="flex items-center justify-center py-4">
            <DonutChart data={CATEGORY_SPLIT} centerValue="100%" centerLabel="share" />
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Pending approvals</CardTitle>
            <Button asChild variant="ghost" size="sm"><Link to="/admin/courses">Review all <ArrowRight className="size-4" /></Link></Button>
          </CardHeader>
          <CardContent className="space-y-2">
            {pending.map((c) => (
              <div key={c.id} className="flex items-center justify-between rounded-md border border-border p-3">
                <div>
                  <p className="text-sm font-medium">{c.title}</p>
                  <p className="text-xs text-muted-foreground">{c.instructor} · {formatMoney(c.price)}</p>
                </div>
                <Badge variant="warning">in review</Badge>
              </div>
            ))}
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex-row items-center justify-between">
            <CardTitle className="text-base">Recent activity</CardTitle>
            <Button asChild variant="ghost" size="sm"><Link to="/admin/audit">Audit log <ArrowRight className="size-4" /></Link></Button>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2.5">
              {AUDIT_LOG.slice(0, 5).map((a) => (
                <li key={a.id} className="flex items-center justify-between gap-3 text-sm">
                  <span className="min-w-0">
                    <span className="font-mono text-xs text-primary">{a.action}</span>
                    <span className="ml-2 truncate text-muted-foreground">{a.target}</span>
                  </span>
                  <span className="shrink-0 text-xs text-muted-foreground tabular-nums">{a.at.split(" ")[1]}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
