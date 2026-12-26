import { Link } from "react-router-dom";
import { Award, Download, ShieldCheck, Eye } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/context/AuthContext";
import { getCertificates, useLearningStore } from "@/lib/learningStore";
import { MY_CERTIFICATES } from "@/data/seed";
import { formatDate } from "@/lib/format";

export function MyCertificates() {
  const { user } = useAuth();
  useLearningStore();

  // Baseline demo cert (already-earned) + any newly issued via exams.
  const baseline = MY_CERTIFICATES.map((c) => ({
    id: c.id,
    courseTitle: c.courseTitle,
    grade: c.grade,
    score: c.score,
    issuedAt: c.issuedAt,
    campus: "NFSU Pune Campus",
  }));
  const issued = getCertificates(user?.uid);
  const map = new Map();
  [...baseline, ...issued].forEach((c) => map.set(c.id, c));
  const certificates = [...map.values()];

  return (
    <div className="space-y-6">
      <header>
        <h1 className="font-display text-2xl font-semibold tracking-tight sm:text-3xl">My Certificates</h1>
        <p className="mt-1 text-muted-foreground">Your earned NFSU credentials - download or share anytime.</p>
      </header>

      {certificates.length === 0 ? (
        <div className="flex flex-col items-center gap-3 rounded-lg border border-dashed border-border py-16 text-center">
          <span className="flex size-12 items-center justify-center rounded-xl bg-gold-soft text-gold">
            <Award className="size-6" />
          </span>
          <p className="font-medium">No certificates yet</p>
          <p className="max-w-sm text-sm text-muted-foreground">Complete a course and pass its final exam to earn a verifiable NFSU certificate.</p>
          <Button asChild className="mt-2"><Link to="/dashboard/exams">View exams</Link></Button>
        </div>
      ) : (
        <div className="grid gap-5 sm:grid-cols-2">
          {certificates.map((cert) => (
            <Card key={cert.id} className="overflow-hidden">
              <div className="flex items-center justify-between border-b border-border bg-gold-soft px-5 py-3">
                <div className="flex items-center gap-2">
                  <Award className="size-5 text-gold" />
                  <Badge variant="gold">{cert.grade}</Badge>
                </div>
                <span className="text-sm font-medium text-gold-soft-foreground tabular-nums">{cert.score}%</span>
              </div>
              <CardContent className="p-5">
                <h3 className="font-medium leading-snug">{cert.courseTitle}</h3>
                <p className="mt-1 text-sm text-muted-foreground">Issued {formatDate(cert.issuedAt)} · {cert.campus}</p>
                <p className="mt-2 font-mono text-xs text-muted-foreground">{cert.id}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  <Button asChild size="sm"><Link to={`/certificate/${cert.id}`}><Eye className="size-4" /> View</Link></Button>
                  <Button asChild size="sm" variant="outline"><Link to={`/verify/${cert.id}`}><ShieldCheck className="size-4" /> Verify</Link></Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
