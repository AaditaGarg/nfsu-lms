import { Link } from "react-router-dom";
import { ShieldCheck, Award, Trophy, ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/Logo";

const POINTS = [
  { icon: ShieldCheck, text: "Learn from NFSU faculty with hands-on labs" },
  { icon: Award, text: "Earn branded, verifiable certificates" },
  { icon: Trophy, text: "Compete in national CTFs and hackathons" },
];

export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Institutional panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex bg-grid">
        <Link to="/" aria-label="NFSU LMS home">
          <Logo tone="onDark" />
        </Link>
        <div className="max-w-md">
          <h2 className="font-display text-3xl font-semibold leading-tight text-white">
            The digital campus of the National Forensic Sciences University.
          </h2>
          <ul className="mt-8 space-y-4">
            {POINTS.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-sm text-white/80">
                <span className="flex size-9 items-center justify-center rounded-md bg-white/5 ring-1 ring-gold/30">
                  <Icon className="size-4.5 text-sidebar-primary" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>
        <p className="text-xs text-white/40">Institution of National Importance · Pilot at NFSU Goa Campus</p>
      </div>

      {/* Form */}
      <div className="flex flex-col justify-center px-4 py-12 sm:px-6">
        <div className="mx-auto w-full max-w-sm">
          <Link to="/" className="mb-8 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground lg:hidden">
            <ArrowLeft className="size-4" /> Back to home
          </Link>
          <div className="lg:hidden"><Logo /></div>
          <h1 className="mt-6 font-display text-2xl font-semibold tracking-tight lg:mt-0">{title}</h1>
          {subtitle && <p className="mt-1.5 text-sm text-muted-foreground">{subtitle}</p>}
          <div className="mt-8">{children}</div>
          {footer && <div className="mt-6 text-center text-sm text-muted-foreground">{footer}</div>}
        </div>
      </div>
    </div>
  );
}
