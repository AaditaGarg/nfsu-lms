import { Link } from "react-router-dom";
import { ShieldCheck, Award, Trophy, ArrowLeft } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { PHOTOS } from "@/data/photos";

const POINTS = [
  { icon: ShieldCheck, text: "Programmes taught with CFSL Pune scientists" },
  { icon: Award, text: "Certificates anyone can verify" },
  { icon: Trophy, text: "Sign in with an email code - no password" },
];

export function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-2">
      {/* Institutional panel */}
      <div className="relative hidden flex-col justify-between overflow-hidden bg-sidebar p-12 text-sidebar-foreground lg:flex">
        <img src={PHOTOS.hero.src} alt="" className="absolute inset-0 size-full object-cover opacity-25" />
        <div className="absolute inset-0 bg-gradient-to-t from-sidebar via-sidebar/80 to-sidebar/40" />
        <Link to="/" aria-label="NFSU LMS home" className="relative">
          <Logo tone="onDark" />
        </Link>
        <div className="relative max-w-md">
          <h2 className="font-display text-3xl font-semibold leading-tight text-white">
            NFSU Pune Campus admissions and learning.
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
        <p className="relative text-xs text-white/50">Institution of National Importance · NFSU Pune Campus</p>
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
