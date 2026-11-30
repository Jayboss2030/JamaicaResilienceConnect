import { Link } from "@tanstack/react-router";
import { PUBLIC_LINKS, BrandMark } from "@/components/public/PublicNav";

export default function PublicFooter() {
  return (
    <footer className="mt-20 border-t border-border bg-card">
      <div className="container-page grid gap-10 py-12 md:grid-cols-3">
        <div>
          <BrandMark />
          <p className="mt-4 max-w-xs text-sm leading-relaxed text-muted-foreground">
            A university prototype exploring how shared data can connect preparedness guidance, shelter information,
            community reporting and risk monitoring across Jamaica's 14 parishes.
          </p>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Explore</h2>
          <ul className="mt-4 grid gap-2.5 text-sm">
            {PUBLIC_LINKS.filter((l) => l.to !== "/").map((l) => (
              <li key={l.to}>
                <Link to={l.to} className="text-foreground/80 transition-colors hover:text-primary">
                  {l.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted-foreground">Your account</h2>
          <ul className="mt-4 grid gap-2.5 text-sm">
            <li>
              <Link to="/register" className="text-foreground/80 transition-colors hover:text-primary">
                Create an account
              </Link>
            </li>
            <li>
              <Link to="/login" className="text-foreground/80 transition-colors hover:text-primary">
                Sign in
              </Link>
            </li>
            <li>
              <Link to="/app/report" className="text-foreground/80 transition-colors hover:text-primary">
                Report an incident
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-border">
        <div className="container-page flex flex-col gap-3 py-6 text-xs leading-relaxed text-muted-foreground sm:flex-row sm:items-start sm:justify-between">
          <p className="max-w-2xl">
            <span className="font-semibold text-foreground">Prototype disclaimer.</span> Jamaica Resilience Connect is an
            academic demonstration and is not operated, endorsed or maintained by ODPEM or any government agency. All
            notices, shelters, incidents and risk results are simulated sample data. Always follow official emergency
            instructions issued by the relevant Jamaican authorities.
          </p>
          <p className="shrink-0">© {new Date().getFullYear()} University prototype</p>
        </div>
      </div>
    </footer>
  );
}