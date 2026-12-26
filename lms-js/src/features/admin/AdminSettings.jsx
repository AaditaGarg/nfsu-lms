import { useState } from "react";
import { toast } from "sonner";
import { Save, Palette, Building2, Receipt, CreditCard } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";

export function AdminSettings() {
  const [s, setS] = useState({
    institution: "National Forensic Sciences University",
    campus: "NFSU Pune Campus",
    primary: "#1E3A5F",
    accent: "#A16207",
    gstin: "30ABCDE1234F1Z5",
    gstRate: 18,
    razorpayKey: "rzp_live_••••••••••",
    autoIssueCerts: true,
  });
  const set = (patch) => setS((prev) => ({ ...prev, ...patch }));

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Platform Settings</h1>
          <p className="mt-1 text-muted-foreground">Branding, campus, tax and payment configuration.</p>
        </div>
        <Button onClick={() => toast.success("Settings saved")}><Save className="size-4" /> Save changes</Button>
      </header>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Building2 className="size-4" /> Institution</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <F label="Institution name"><Input value={s.institution} onChange={(e) => set({ institution: e.target.value })} /></F>
            <F label="Active campus"><Input value={s.campus} onChange={(e) => set({ campus: e.target.value })} /></F>
            <label className="flex items-center justify-between text-sm">Auto-issue certificates on pass <Switch checked={s.autoIssueCerts} onCheckedChange={(v) => set({ autoIssueCerts: v })} /></label>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Palette className="size-4" /> Branding</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <F label="Primary colour">
              <div className="flex items-center gap-2">
                <span className="size-8 rounded-md border border-border" style={{ background: s.primary }} />
                <Input value={s.primary} onChange={(e) => set({ primary: e.target.value })} className="font-mono" />
              </div>
            </F>
            <F label="Accent colour">
              <div className="flex items-center gap-2">
                <span className="size-8 rounded-md border border-border" style={{ background: s.accent }} />
                <Input value={s.accent} onChange={(e) => set({ accent: e.target.value })} className="font-mono" />
              </div>
            </F>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><Receipt className="size-4" /> Tax</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <F label="GSTIN"><Input value={s.gstin} onChange={(e) => set({ gstin: e.target.value })} className="font-mono" /></F>
            <F label="GST rate (%)"><Input type="number" value={s.gstRate} onChange={(e) => set({ gstRate: Number(e.target.value) })} /></F>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle className="flex items-center gap-2 text-base"><CreditCard className="size-4" /> Payments</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <F label="Razorpay key id"><Input value={s.razorpayKey} onChange={(e) => set({ razorpayKey: e.target.value })} className="font-mono" /></F>
            <p className="text-xs text-muted-foreground">The secret key is stored server-side and never exposed to the client.</p>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

function F({ label, children }) {
  return (
    <div className="space-y-1.5">
      <Label>{label}</Label>
      {children}
    </div>
  );
}
