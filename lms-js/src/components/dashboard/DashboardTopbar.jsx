import { Link } from "react-router-dom";
import { Menu, Search, Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { UserMenu } from "@/components/common/UserMenu";

export function DashboardTopbar({ onOpenSidebar, title }) {
  return (
    <header className="sticky top-0 z-30 flex h-16 items-center gap-3 border-b border-border bg-background/85 px-4 backdrop-blur sm:px-6">
      <button
        className="inline-flex size-9 items-center justify-center rounded-md text-foreground hover:bg-accent lg:hidden"
        onClick={onOpenSidebar}
        aria-label="Open navigation"
      >
        <Menu className="size-5" />
      </button>

      {title && <h1 className="text-base font-semibold tracking-tight">{title}</h1>}

      <div className="ml-auto flex items-center gap-1.5">
        <Button asChild variant="ghost" size="sm" className="hidden text-muted-foreground md:inline-flex">
          <Link to="/dashboard/search">
            <Search className="size-4" /> Search
          </Link>
        </Button>
        <Button variant="ghost" size="icon" aria-label="Notifications" className="relative">
          <Bell className="size-4.5" />
          <span className="absolute right-2 top-2 size-2 rounded-full bg-gold ring-2 ring-background" />
        </Button>
        <ThemeToggle />
        <div className="ml-1"><UserMenu /></div>
      </div>
    </header>
  );
}
