import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  Bell,
  Building2,
  ChevronLeft,
  ChevronsUpDown,
  ClipboardList,
  CloudRain,
  Construction,
  Database,
  Droplets,
  FileSearch,
  Gauge,
  History,
  Home,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  Waves,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { useAuth } from "@/lib/AuthContext";
import { useSignOut } from "@/lib/sign-out";
import { displayName, initials, isAdmin, roleLabel } from "@/lib/user";
import { cn } from "@/lib/utils";

const NAV = [
  { group: "Monitoring", items: [
    { to: "/dashboard", label: "Overview", icon: Gauge, exact: true },
    { to: "/dashboard/incidents", label: "Incident reports", icon: ClipboardList },
    { to: "/dashboard/risk", label: "Risk monitoring", icon: Waves },
    { to: "/dashboard/rainfall", label: "Rainfall monitoring", icon: CloudRain },
    { to: "/dashboard/river", label: "River monitoring", icon: Droplets },
    { to: "/dashboard/bridge", label: "Bridge monitoring", icon: Construction },
  ]},
  { group: "Public information", adminOnly: true, items: [
    { to: "/dashboard/notices", label: "Emergency notices", icon: ShieldCheck },
    { to: "/dashboard/shelters", label: "Shelter management", icon: Building2 },
    { to: "/dashboard/communities", label: "Parishes and communities", icon: Home },
    { to: "/dashboard/historical", label: "Historical disasters", icon: History },
  ]},
  { group: "Administration", items: [
    { to: "/dashboard/users", label: "User management", icon: Users, adminOnly: true },
    { to: "/dashboard/notifications", label: "Notifications", icon: Bell },
    { to: "/dashboard/sources", label: "Data sources", icon: Database },
    { to: "/dashboard/audit", label: "Audit logs", icon: FileSearch, adminOnly: true },
    { to: "/dashboard/settings", label: "Settings", icon: Settings },
  ]},
];

function NavList({ user, collapsed, onNavigate }) {
  return (
    <nav aria-label="Dashboard" className="grid gap-5">
      {NAV.map((section) => {
        if (section.adminOnly && !isAdmin(user)) return null;
        const items = section.items.filter((i) => !i.adminOnly || isAdmin(user));
        if (!items.length) return null;
        return (
          <div key={section.group}>
            {!collapsed && (
              <p className="px-3 pb-1.5 text-[10px] font-bold uppercase tracking-[0.16em] text-muted-foreground">
                {section.group}
              </p>
            )}
            <ul className="grid gap-0.5">
              {items.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    onClick={onNavigate}
                    title={collapsed ? item.label : undefined}
                    activeOptions={{ exact: !!item.exact }}
                    className={cn(
                      "flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                      collapsed && "justify-center px-2"
                    )}
                    activeProps={{ className: cn("bg-primary/12 text-primary hover:bg-primary/15 hover:text-primary") }}
                  >
                    <item.icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        );
      })}
    </nav>
  );
}

function SidebarBody({ user, collapsed, onNavigate, onCollapse }) {
  const signOut = useSignOut();
  const navigate = useNavigate();

  return (
    <div className="flex h-full flex-col">
      <div className={cn("flex items-center gap-2 border-b border-sidebar-border px-3 py-3", collapsed && "justify-center px-2")}>
        <Link to="/dashboard" className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-primary text-primary-foreground">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          {!collapsed && (
            <span className="min-w-0 leading-tight">
              <span className="block truncate font-heading text-sm font-extrabold">Resilience Connect</span>
              <span className="block text-[10px] font-semibold uppercase tracking-[0.14em] text-muted-foreground">
                Staff dashboard
              </span>
            </span>
          )}
        </Link>
        {onCollapse && (
          <Button variant="ghost" size="icon" className="ml-auto h-8 w-8" onClick={onCollapse} aria-label="Collapse navigation">
            <ChevronLeft className="h-4 w-4" />
          </Button>
        )}
      </div>

      <div className="flex-1 overflow-y-auto px-2 py-4">
        <NavList user={user} collapsed={collapsed} onNavigate={onNavigate} />
      </div>

      <div className="border-t border-sidebar-border p-2">
        {!collapsed && (
          <div className="mb-2 flex items-center gap-2 rounded-lg bg-sidebar-accent px-2.5 py-2">
            <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-primary text-[11px] font-bold text-primary-foreground">
              {initials(user)}
            </span>
            <span className="min-w-0">
              <span className="block truncate text-xs font-semibold">{displayName(user)}</span>
              <span className="block truncate text-[11px] text-muted-foreground">{roleLabel(user)}</span>
            </span>
          </div>
        )}
        <div className={cn("flex items-center gap-1", collapsed && "flex-col")}>
          <ThemeToggle className="h-8 w-8" />
          <Button
            variant="ghost"
            size="sm"
            className={cn("flex-1 justify-start gap-2 text-xs", collapsed && "justify-center px-0")}
            onClick={() => navigate({ to: "/app" })}
          >
            <Home className="h-4 w-4" /> {!collapsed && "Citizen view"}
          </Button>
          <Button
            variant="ghost"
            size="sm"
            className={cn("justify-start gap-2 text-xs", collapsed && "justify-center px-0")}
            onClick={() => signOut("/admin/login")}
            aria-label="Sign out"
          >
            <LogOut className="h-4 w-4" /> {!collapsed && "Sign out"}
          </Button>
        </div>
      </div>
    </div>
  );
}

export default function DashboardSidebar() {
  const { user } = useAuth();
  const [collapsed, setCollapsed] = useState(false);
  const [open, setOpen] = useState(false);

  return (
    <>
      <aside
        className={cn(
          "hidden shrink-0 border-r border-sidebar-border bg-sidebar transition-all duration-200 lg:block",
          collapsed ? "w-[68px]" : "w-64"
        )}
      >
        <div className="sticky top-0 h-screen">
          <SidebarBody user={user} collapsed={collapsed} onCollapse={() => setCollapsed(true)} />
          {collapsed && (
            <Button
              variant="ghost"
              size="icon"
              className="absolute right-1 top-16 h-7 w-7"
              onClick={() => setCollapsed(false)}
              aria-label="Expand navigation"
            >
              <ChevronsUpDown className="h-3.5 w-3.5 rotate-90" />
            </Button>
          )}
        </div>
      </aside>

      <div className="sticky top-0 z-30 flex h-14 items-center gap-2 border-b border-border bg-background/95 px-3 backdrop-blur lg:hidden">
        <Sheet open={open} onOpenChange={setOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" aria-label="Open navigation menu">
              {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="w-72 p-0">
            <SidebarBody user={user} collapsed={false} onNavigate={() => setOpen(false)} />
          </SheetContent>
        </Sheet>
        <span className="flex items-center gap-2 text-sm font-bold">
          <ShieldCheck className="h-4 w-4 text-primary" aria-hidden="true" /> Staff dashboard
        </span>
        <ThemeToggle className="ml-auto h-9 w-9" />
      </div>
    </>
  );
}