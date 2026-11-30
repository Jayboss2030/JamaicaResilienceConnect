import { useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { Menu, X, LayoutDashboard, LogIn } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Image } from "@/components/ui/image";
import ThemeToggle from "@/components/shared/ThemeToggle";
import { APP_LOGO_URL } from "@/lib/branding";
import { useAuth } from "@/lib/AuthContext";
import { useSignOut } from "@/lib/sign-out";
import { cn } from "@/lib/utils";

export const PUBLIC_LINKS = [
  { to: "/", label: "Home" },
  { to: "/hurricane", label: "Hurricane Information" },
  { to: "/preparedness", label: "Preparedness" },
  { to: "/shelters", label: "Find a Shelter" },
  { to: "/updates", label: "Community Updates" },
  { to: "/history", label: "Historical Disasters" },
  { to: "/about", label: "About" },
];

export function BrandMark({ className }) {
  return (
    <span className={cn("flex items-center", className)}>
      <Image
        src={APP_LOGO_URL}
        alt="Jamaica Resilience Connect"
        className="h-10 w-auto rounded-md"
        fittingType="fit"
      />
    </span>
  );
}

export default function PublicNav() {
  const [open, setOpen] = useState(false);
  const { user, isAuthenticated, isLoadingAuth, navigateToLogin } = useAuth();
  const signOut = useSignOut();
  const navigate = useNavigate();

  return (
    <header className="sticky top-0 z-40 border-b border-border bg-background/90 backdrop-blur supports-[backdrop-filter]:bg-background/75">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link to="/" className="focus-ring rounded-lg" onClick={() => setOpen(false)}>
          <BrandMark />
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {PUBLIC_LINKS.map((l) => (
            <Link
              key={l.to}
              to={l.to}
              className="focus-ring rounded-md px-3 py-2 text-sm font-medium text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
              activeProps={{ className: "text-primary bg-primary/8" }}
              activeOptions={{ exact: l.to === "/" }}
            >
              {l.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-1.5">
          <ThemeToggle />
          {!isLoadingAuth && isAuthenticated ? (
            <Button size="sm" className="hidden sm:inline-flex" onClick={() => navigate({ to: "/app" })}>
              <LayoutDashboard className="mr-1.5 h-4 w-4" /> My space
            </Button>
          ) : (
            <>
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex" onClick={navigateToLogin}>
                Sign in
              </Button>
              <Button size="sm" className="hidden sm:inline-flex" onClick={() => navigate({ to: "/register" })}>
                Register
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </Button>
        </div>
      </div>

      {open && (
        <div className="border-t border-border bg-card lg:hidden">
          <nav aria-label="Mobile" className="container-page grid gap-1 py-3">
            {PUBLIC_LINKS.map((l) => (
              <Link
                key={l.to}
                to={l.to}
                onClick={() => setOpen(false)}
                className="rounded-lg px-3 py-2.5 text-sm font-medium text-foreground hover:bg-muted"
              >
                {l.label}
              </Link>
            ))}
            <div className="mt-2 grid grid-cols-2 gap-2">
              {isAuthenticated ? (
                <>
                  <Button
                    onClick={() => {
                      setOpen(false);
                      navigate({ to: "/app" });
                    }}
                  >
                    My space
                  </Button>
                  <Button variant="outline" onClick={() => signOut()}>
                    Sign out
                  </Button>
                </>
              ) : (
                <>
                  <Button
                    variant="outline"
                    onClick={() => {
                      setOpen(false);
                      navigateToLogin();
                    }}
                  >
                    <LogIn className="mr-1.5 h-4 w-4" /> Sign in
                  </Button>
                  <Button
                    onClick={() => {
                      setOpen(false);
                      navigate({ to: "/register" });
                    }}
                  >
                    Register
                  </Button>
                </>
              )}
            </div>
            {user && <p className="px-3 pt-1 text-xs text-muted-foreground">Signed in as {user.full_name || user.email}</p>}
          </nav>
        </div>
      )}
    </header>
  );
}