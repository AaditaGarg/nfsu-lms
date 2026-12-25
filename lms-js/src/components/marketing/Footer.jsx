import { Link } from "react-router-dom";
import { Logo } from "@/components/brand/Logo";

const COLUMNS = [
  {
    heading: "Learn",
    links: [
      { to: "/courses", label: "All Courses" },
      { to: "/courses?category=digital-forensics", label: "Digital Forensics" },
      { to: "/courses?category=cyber-security", label: "Cyber Security" },
      { to: "/events", label: "Events & CTFs" },
    ],
  },
  {
    heading: "Institution",
    links: [
      { to: "/campus", label: "For Campus / Cohorts" },
      { to: "/instructors", label: "Our Instructors" },
      { to: "/verify", label: "Verify a Certificate" },
      { to: "/about", label: "About NFSU LMS" },
    ],
  },
  {
    heading: "Support",
    links: [
      { to: "/contact", label: "Contact" },
      { to: "/admin/sign-in", label: "Staff sign in" },
      { to: "/terms", label: "Terms of Use" },
      { to: "/privacy", label: "Privacy Policy" },
      { to: "/refund-policy", label: "Refund Policy" },
    ],
  },
];

export function Footer() {
  return (
    <footer className="border-t border-border bg-card">
      <div className="mx-auto max-w-content px-4 py-14 sm:px-6">
        <div className="grid gap-10 md:grid-cols-[1.4fr_1fr_1fr_1fr]">
          <div>
            <Logo />
            <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
              The learning &amp; examination platform of the National Forensic Sciences University - the world's first university dedicated to forensic sciences.
            </p>
            <p className="mt-3 text-xs leading-relaxed text-muted-foreground">
              An Institution of National Importance<br />
              Ministry of Home Affairs, Government of India
            </p>
            <p className="mt-3 font-display text-sm text-gold" lang="sa">विद्या अमृतं अश्नुते</p>
          </div>
          {COLUMNS.map((col) => (
            <div key={col.heading}>
              <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{col.heading}</h4>
              <ul className="mt-4 space-y-2.5">
                {col.links.map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="text-sm text-foreground/80 transition-colors hover:text-primary">
                      {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
        <div className="mt-12 flex flex-col items-start justify-between gap-3 border-t border-border pt-6 text-xs text-muted-foreground sm:flex-row sm:items-center">
          <p>© {new Date().getFullYear()} National Forensic Sciences University. All rights reserved.</p>
          <p>Pilot deployment - NFSU Goa Campus.</p>
        </div>
      </div>
    </footer>
  );
}
