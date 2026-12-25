import { useState } from "react";
import { Link, NavLink } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { Logo } from "@/components/brand/Logo";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { UserMenu } from "@/components/common/UserMenu";
import { useAuth } from "@/context/AuthContext";
import { cn } from "@/components/ui/utils";

const LINKS = [
  { to: "/courses", label: "Courses" },
  { to: "/apply", label: "Admissions" },
  { to: "/events", label: "Events" },
  { to: "/campus", label: "For Campus" },
  { to: "/verify", label: "Verify Certificate" },
];

export function Navbar() {
  const { isAuthenticated } = useAuth();
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur supports-[backdrop-filter]:bg-background/70">
      <div className="mx-auto flex h-16 max-w-content items-center justify-between gap-4 px-4 sm:px-6">
        <Link to="/" aria-label="NFSU LMS home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {LINKS.map((l) => (
            <NavLink
              key={l.to}
              to={l.to}
              className={({ isActive }) =>
                cn(
                  "rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-accent hover:text-foreground",
                  isActive && "text-foreground",
                )
              }
            >
              {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <ThemeToggle className="hidden sm:inline-flex" />
          {isAuthenticated ? (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/dashboard">Dashboard</Link>
              </Button>
              <UserMenu />
            </>
          ) : (
            <>
              <Button asChild variant="ghost" size="sm" className="hidden sm:inline-flex">
                <Link to="/sign-in">Student sign in</Link>
              </Button>
              <Button asChild size="sm">
                <Link to="/apply">Apply now</Link>
              </Button>
            </>
          )}
          <button
            className="inline-flex size-9 items-center justify-center rounded-md text-foreground hover:bg-accent lg:hidden"
            onClick={() => setOpen((v) => !v)}
            aria-label="Toggle menu"
            aria-expanded={open}
          >
            {open ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-background lg:hidden">
          <nav className="mx-auto flex max-w-content flex-col gap-1 px-4 py-3">
            {LINKS.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className={({ isActive }) =>
                  cn(
                    "rounded-md px-3 py-2.5 text-sm font-medium text-muted-foreground hover:bg-accent hover:text-foreground",
                    isActive && "bg-accent text-foreground",
                  )
                }
              >
                {l.label}
              </NavLink>
            ))}
            {!isAuthenticated && (
              <Button asChild variant="outline" className="mt-2">
                <Link to="/sign-in" onClick={() => setOpen(false)}>Student sign in</Link>
              </Button>
            )}
            {!isAuthenticated && (
              <Link to="/admin/sign-in" onClick={() => setOpen(false)} className="px-3 py-2 text-center text-xs text-muted-foreground hover:text-foreground">Staff sign in</Link>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
