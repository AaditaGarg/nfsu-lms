import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { ShieldCheck, ShieldX, Search, BadgeCheck, QrCode } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { MY_CERTIFICATES } from "@/data/seed";
import { findCertificateById } from "@/lib/learningStore";
import { formatDate } from "@/lib/format";

// Seed verification records (mirrors the public `certificates` verification view).
const RECORDS = {
  "NFSU-PUNE-2026-004821": {
    id: "NFSU-PUNE-2026-004821",
    holder: "Aarav Mehta",
    courseTitle: "Cyber Law & Digital Evidence",
    grade: "Distinction",
    score: 92,
    issuedAt: "2026-06-18",
    campus: "NFSU Pune Campus",
    status: "valid",
  },
};

export function VerifyCertificate() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [input, setInput] = useState(id || "");
  const [result, setResult] = useState(undefined); // undefined = not searched

  useEffect(() => {
    if (!id) return;
    const stored = findCertificateById(id);
    if (stored) {
      setResult({ ...stored, status: stored.status || "valid" });
    } else {
      setResult(RECORDS[id] || null);
    }
  }, [id]);

  function onSubmit(e) {
    e.preventDefault();
    const clean = input.trim().toUpperCase();
    if (clean) navigate(`/verify/${clean}`);
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-16 sm:px-6">
      <div className="text-center">
        <span className="mx-auto flex size-12 items-center justify-center rounded-xl bg-secondary text-primary">
          <ShieldCheck className="size-6" />
        </span>
        <h1 className="mt-5 font-display text-3xl font-semibold tracking-tight">Verify a certificate</h1>
        <p className="mt-2 text-muted-foreground">
          Enter a certificate ID (or scan its QR code) to confirm it was genuinely issued by NFSU.
        </p>
      </div>

      <form onSubmit={onSubmit} className="mx-auto mt-8 flex max-w-md gap-2">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="NFSU-PUNE-2026-XXXXXX"
            className="pl-9 font-mono"
            aria-label="Certificate ID"
          />
        </div>
        <Button type="submit">Verify</Button>
      </form>

      {result === null && (
        <Card className="mx-auto mt-8 max-w-md border-destructive/30">
          <CardContent className="flex items-center gap-3 p-5">
            <ShieldX className="size-6 shrink-0 text-destructive" />
            <div>
              <p className="font-medium">No certificate found</p>
              <p className="text-sm text-muted-foreground">We couldn't find a certificate with ID <span className="font-mono">{id}</span>.</p>
            </div>
          </CardContent>
        </Card>
      )}

      {result && (
        <Card className="mx-auto mt-8 max-w-md overflow-hidden">
          <div className="flex items-center gap-2 bg-success-soft px-5 py-3 text-success">
            <BadgeCheck className="size-5" />
            <span className="text-sm font-semibold">Valid certificate</span>
            <Badge variant="success" className="ml-auto">Verified</Badge>
          </div>
          <CardContent className="space-y-4 p-6">
            <Row label="Certificate holder" value={result.holder} />
            <Row label="Course" value={result.courseTitle} />
            <Row label="Grade" value={<><Badge variant="gold" className="mr-1.5">{result.grade}</Badge> {result.score}%</>} />
            <Row label="Issued" value={`${formatDate(result.issuedAt)} · ${result.campus}`} />
            <Row label="Certificate ID" value={<span className="font-mono text-sm">{result.id}</span>} />
            <div className="flex items-center gap-3 rounded-md bg-muted p-3 text-xs text-muted-foreground">
              <QrCode className="size-8 shrink-0" />
              This credential is recorded on NFSU's certificate registry and can be independently re-verified at any time.
            </div>
          </CardContent>
        </Card>
      )}

      {result === undefined && !id && (
        <p className="mt-8 text-center text-xs text-muted-foreground">
          Try a sample: <button className="font-mono underline hover:text-foreground" onClick={() => navigate(`/verify/${MY_CERTIFICATES[0].id}`)}>{MY_CERTIFICATES[0].id}</button>
        </p>
      )}
    </div>
  );
}

function Row({ label, value }) {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-border pb-3 last:border-0 last:pb-0">
      <span className="text-sm text-muted-foreground">{label}</span>
      <span className="text-right text-sm font-medium">{value}</span>
    </div>
  );
}
