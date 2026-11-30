import { Link } from "@tanstack/react-router";
import { Bell, Home, LifeBuoy, Megaphone, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

const ITEMS = [
  { to: "/app", label: "Home", icon: Home, exact: true },
  { to: "/app/alerts", label: "Alerts", icon: Bell },
  { to: "/app/shelters", label: "Shelters", icon: LifeBuoy },
  { to: "/app/report", label: "Report", icon: Megaphone },
  { to: "/app/reports", label: "My reports", icon: FileText },
];

export default function BottomNav() {
  return (
    <nav
      aria-label="Citizen navigation"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-border bg-card/95 backdrop-blur lg:hidden"
    >
      <ul className="mx-auto grid max-w-lg grid-cols-5">
        {ITEMS.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              activeOptions={{ exact: !!item.exact }}
              className="flex flex-col items-center gap-1 px-1 py-2.5 text-[10px] font-medium text-muted-foreground transition-colors"
              activeProps={{ className: cn("text-primary") }}
            >
              <item.icon className="h-5 w-5" aria-hidden="true" />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

export function SideNav() {
  return (
    <nav aria-label="Citizen navigation" className="hidden lg:block">
      <ul className="grid gap-1">
        {ITEMS.map((item) => (
          <li key={item.to}>
            <Link
              to={item.to}
              activeOptions={{ exact: !!item.exact }}
              className="flex items-center gap-2.5 rounded-lg px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              activeProps={{ className: cn("bg-primary/10 text-primary") }}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}