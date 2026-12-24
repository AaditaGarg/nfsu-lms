import { NavLink, Link } from "react-router-dom";
import {
  LayoutDashboard,
  BookOpen,
  Award,
  Users,
  FileCheck,
  Settings,
  Compass,
  Trophy,
  Wallet,
  FileQuestion,
  GraduationCap,
  ShieldCheck,
  BarChart3,
  ScrollText,
  Tag,
  ClipboardCheck,
} from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { cn } from "@/components/ui/utils";

export const LEARNER_NAV = [
  { to: "/dashboard", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/dashboard/applications", label: "Applications", icon: ClipboardCheck },
  { to: "/dashboard/courses", label: "My Courses", icon: BookOpen },
  { to: "/dashboard/exams", label: "Exams", icon: FileCheck },
  { to: "/dashboard/certificates", label: "Certificates", icon: Award },
  { to: "/dashboard/cohort", label: "My Cohort", icon: Users },
  { to: "/dashboard/events", label: "Events", icon: Trophy },
  { to: "/dashboard/settings", label: "Settings", icon: Settings },
];

export const INSTRUCTOR_NAV = [
  { to: "/instructor", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/instructor/courses", label: "My Courses", icon: BookOpen },
  { to: "/instructor/questions", label: "Question Bank", icon: FileQuestion },
  { to: "/instructor/exams", label: "Exams", icon: FileCheck },
  { to: "/instructor/cohorts", label: "Cohorts", icon: GraduationCap },
  { to: "/instructor/earnings", label: "Earnings", icon: Wallet },
  { to: "/instructor/settings", label: "Settings", icon: Settings },
];

export const ADMIN_NAV = [
  { to: "/admin", label: "Overview", icon: LayoutDashboard, end: true },
  { to: "/admin/applications", label: "Applications", icon: ClipboardCheck },
  { to: "/admin/users", label: "Users & Roles", icon: Users },
  { to: "/admin/courses", label: "Courses", icon: BookOpen },
  { to: "/admin/finance", label: "Finance & Payouts", icon: Wallet },
  { to: "/admin/coupons", label: "Coupons", icon: Tag },
  { to: "/admin/events", label: "Events", icon: Trophy },
  { to: "/admin/certificates", label: "Certificates", icon: ShieldCheck },
  { to: "/admin/reports", label: "Reports", icon: BarChart3 },
  { to: "/admin/audit", label: "Audit Log", icon: ScrollText },
  { to: "/admin/settings", label: "Settings", icon: Settings },
];

export function Sidebar({ nav = LEARNER_NAV, onNavigate }) {
  return (
    <div className="flex h-full flex-col bg-sidebar text-sidebar-foreground">
      <div className="flex h-16 items-center border-b border-sidebar-border px-5">
        <Link to="/" onClick={onNavigate} aria-label="NFSU LMS home">
          <Logo tone="onDark" subtitle={null} />
        </Link>
      </div>

      <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-4">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            onClick={onNavigate}
            className={({ isActive }) =>
              cn(
                "group relative flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium transition-colors",
                isActive
                  ? "bg-sidebar-accent text-sidebar-accent-foreground"
                  : "text-sidebar-foreground/80 hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground",
              )
            }
          >
            {({ isActive }) => (
              <>
                {isActive && (
                  <span className="absolute inset-y-1.5 left-0 w-1 rounded-r bg-sidebar-primary" aria-hidden="true" />
                )}
                <Icon className="size-4.5 shrink-0" />
                {label}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-sidebar-border p-3">
        <Link
          to="/courses"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm font-medium text-sidebar-foreground/80 transition-colors hover:bg-sidebar-accent/60 hover:text-sidebar-accent-foreground"
        >
          <Compass className="size-4.5" /> Browse Catalog
        </Link>
      </div>
    </div>
  );
}
