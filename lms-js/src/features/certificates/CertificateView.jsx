import { useParams, Link } from "react-router-dom";
import { Download, ShieldCheck, ChevronLeft, Share2 } from "lucide-react";
import { toast } from "sonner";
import { Certificate } from "./Certificate";
import { Button } from "@/components/ui/button";
import { findCertificateById } from "@/lib/learningStore";

// Seed certificate (the demo learner's pre-existing one) so it resolves too.
const SEED = {
  "NFSU-PUNE-2026-004821": {
    id: "NFSU-PUNE-2026-004821",
    courseId: "cyber-law-evidence",
    courseTitle: "Cyber Law & Digital Evidence",
    holder: "Aarav Mehta",
    grade: "Distinction",
    score: 92,
    issuedAt: "2026-06-18",
    campus: "NFSU Pune Campus",
  },
};

export function CertificateView() {
  const { id } = useParams();
  const cert = findCertificateById(id) || SEED[id];

  if (!cert) {
    return (
      <div className="mx-auto flex min-h-[60vh] max-w-md flex-col items-center justify-center px-4 text-center">
        <p className="text-lg font-medium">Certificate not found</p>
        <p className="mt-1 text-sm text-muted-foreground">No certificate matches ID {id}.</p>
        <Button asChild className="mt-6"><Link to="/dashboard/certificates">My certificates</Link></Button>
      </div>
    );
  }

  function share() {
    const url = `${window.location.origin}/verify/${cert.id}`;
    navigator.clipboard?.writeText(url);
    toast.success("Verification link copied");
  }

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3 print:hidden">
        <Button asChild variant="ghost" size="sm" className="text-muted-foreground">
          <Link to="/dashboard/certificates"><ChevronLeft className="size-4" /> My certificates</Link>
        </Button>
        <div className="flex gap-2">
          <Button variant="outline" onClick={share}><Share2 className="size-4" /> Share</Button>
          <Button asChild variant="outline"><Link to={`/verify/${cert.id}`}><ShieldCheck className="size-4" /> Verify</Link></Button>
          <Button onClick={() => window.print()}><Download className="size-4" /> Download PDF</Button>
        </div>
      </div>

      <Certificate cert={cert} />

      <p className="mt-6 text-center text-xs text-muted-foreground print:hidden">
        This certificate is stored permanently in your profile and can be re-downloaded or verified anytime.
      </p>
    </div>
  );
}
