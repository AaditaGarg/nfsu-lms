import { Download } from "lucide-react";
import { toast } from "sonner";
import { BarChart, LineChart, DonutChart } from "@/components/charts/Charts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { REVENUE_TREND, ENROLLMENT_TREND, CATEGORY_SPLIT, PASS_RATES } from "@/data/adminSeed";

export function Reports() {
  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Reports &amp; Analytics</h1>
          <p className="mt-1 text-muted-foreground">Sales, enrolments, completion and exam performance.</p>
        </div>
        <Button variant="outline" onClick={() => toast.success("Report exported")}><Download className="size-4" /> Export</Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="text-base">Monthly revenue (₹ lakh)</CardTitle></CardHeader>
          <CardContent><LineChart data={REVENUE_TREND} format={(n) => `${Math.round(n / 100000)}L`} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">New enrolments</CardTitle></CardHeader>
          <CardContent><BarChart data={ENROLLMENT_TREND} color="var(--chart-2)" format={(n) => (n >= 1000 ? `${n / 1000}k` : n)} /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Enrolments by domain</CardTitle></CardHeader>
          <CardContent className="flex justify-center py-4"><DonutChart data={CATEGORY_SPLIT} centerValue="100%" centerLabel="share" /></CardContent>
        </Card>
        <Card>
          <CardHeader><CardTitle className="text-base">Exam pass rates (%)</CardTitle></CardHeader>
          <CardContent><BarChart data={PASS_RATES} color="var(--chart-3)" format={(n) => `${n}%`} /></CardContent>
        </Card>
      </div>
    </div>
  );
}
