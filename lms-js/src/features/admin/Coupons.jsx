import { useState } from "react";
import { toast } from "sonner";
import { Plus, Tag } from "lucide-react";
import { COUPONS } from "@/data/adminSeed";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectTrigger, SelectValue, SelectContent, SelectItem } from "@/components/ui/select";
import { Dialog, DialogTrigger, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { formatMoney } from "@/lib/format";

export function Coupons() {
  const [coupons, setCoupons] = useState(COUPONS);
  const [draft, setDraft] = useState({ code: "", type: "percent", value: 10, scope: "All courses", expiry: "2026-12-31", cap: 1000 });

  function toggle(code) {
    setCoupons((list) => list.map((c) => (c.code === code ? { ...c, active: !c.active } : c)));
  }
  function create() {
    if (!draft.code.trim()) { toast.error("Enter a code"); return; }
    setCoupons((list) => [{ ...draft, code: draft.code.toUpperCase(), uses: 0, active: true }, ...list]);
    toast.success("Coupon created");
    setDraft({ code: "", type: "percent", value: 10, scope: "All courses", expiry: "2026-12-31", cap: 1000 });
  }

  return (
    <div className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">Coupons</h1>
          <p className="mt-1 text-muted-foreground">Discount codes for courses and events.</p>
        </div>
        <Dialog>
          <DialogTrigger asChild><Button><Plus className="size-4" /> New coupon</Button></DialogTrigger>
          <DialogContent>
            <DialogHeader><DialogTitle>Create coupon</DialogTitle></DialogHeader>
            <div className="space-y-3">
              <div className="space-y-1.5"><Label>Code</Label><Input value={draft.code} onChange={(e) => setDraft({ ...draft, code: e.target.value })} placeholder="NFSU10" className="font-mono" /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Type</Label>
                  <Select value={draft.type} onValueChange={(v) => setDraft({ ...draft, type: v })}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent><SelectItem value="percent">Percentage</SelectItem><SelectItem value="flat">Flat amount</SelectItem></SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5"><Label>{draft.type === "percent" ? "Percent" : "Amount (₹)"}</Label><Input type="number" value={draft.value} onChange={(e) => setDraft({ ...draft, value: Number(e.target.value) })} /></div>
              </div>
              <div className="space-y-1.5"><Label>Scope</Label><Input value={draft.scope} onChange={(e) => setDraft({ ...draft, scope: e.target.value })} /></div>
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5"><Label>Usage cap</Label><Input type="number" value={draft.cap} onChange={(e) => setDraft({ ...draft, cap: Number(e.target.value) })} /></div>
                <div className="space-y-1.5"><Label>Expiry</Label><Input type="date" value={draft.expiry} onChange={(e) => setDraft({ ...draft, expiry: e.target.value })} /></div>
              </div>
            </div>
            <DialogFooter>
              <DialogClose asChild><Button variant="outline">Cancel</Button></DialogClose>
              <DialogClose asChild><Button onClick={create}>Create</Button></DialogClose>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </header>

      <Card>
        <CardContent className="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs uppercase tracking-wider text-muted-foreground">
                  <th className="px-5 py-3 font-medium">Code</th>
                  <th className="px-5 py-3 font-medium">Discount</th>
                  <th className="px-5 py-3 font-medium">Scope</th>
                  <th className="px-5 py-3 text-right font-medium">Uses</th>
                  <th className="px-5 py-3 font-medium">Expiry</th>
                  <th className="px-5 py-3 text-right font-medium">Active</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {coupons.map((c) => (
                  <tr key={c.code} className="hover:bg-accent/40">
                    <td className="px-5 py-3"><span className="inline-flex items-center gap-1.5 font-mono font-medium"><Tag className="size-3.5 text-gold" /> {c.code}</span></td>
                    <td className="px-5 py-3">{c.type === "percent" ? `${c.value}% off` : `${formatMoney(c.value)} off`}</td>
                    <td className="px-5 py-3 text-muted-foreground">{c.scope}</td>
                    <td className="px-5 py-3 text-right tabular-nums">{c.uses}/{c.cap}</td>
                    <td className="px-5 py-3 text-muted-foreground tabular-nums">{c.expiry}</td>
                    <td className="px-5 py-3"><div className="flex justify-end"><Switch checked={c.active} onCheckedChange={() => toggle(c.code)} /></div></td>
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
