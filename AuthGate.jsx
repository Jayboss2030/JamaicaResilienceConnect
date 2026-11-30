import { redirect } from "@tanstack/react-router";
import { DefaultCatchBoundary } from "@/components/DefaultCatchBoundary";
import { UserNotRegistered } from "@/components/auth/UserNotRegistered";
import { authQuery } from "@/lib/AuthContext";
import { base44 } from "@/api/base44Client";

class NotRegisteredError extends Error {}

/**
 * The login gate for a pathless layout route (src/routes/_authed.jsx), which gates
 * every route under src/routes/_authed/ (their URLs carry no "_authed" segment):
 *
 *   createFileRoute("/_authed")({ ssr: false, beforeLoad: requireSignedIn, errorComponent: AuthGateError })
 *
 * TanStack Router's authenticated-routes pattern: beforeLoad reads the visitor from the
 * router context (the QueryClient's cached `authQuery`, shared with useAuth()), so a
 * child's loader never runs as an anonymous visitor. Signed out → /login with the way
 * back; signed in but not a user of this app → the not-registered screen. Children read
 * the visitor with `Route.useRouteContext().user`. `ssr: false` — the server is anonymous,
 * so these pages render in the browser only, and children inherit that.
 */
export async function requireSignedIn({ context, location }) {
  // The token is the session. Without it there is nothing to restore, so a cached
  // identity from before a sign-out can never let a protected page render.
  if (!base44.auth.hasToken()) {
    context.queryClient.removeQueries({ queryKey: authQuery.queryKey });
    throw redirect({ to: "/login", search: { returnTo: location.href, from_url: location.href }, reloadDocument: true });
  }
  // A /me outage (429, 503) is not a sign-out: it rejects here and reaches the error
  // boundary, whose "Try again" asks the server again (a failed query caches nothing).
  // An answer older than a minute is re-verified with the server on the next
  // protected navigation, so a session revoked elsewhere stops working here too.
  const cached = context.queryClient.getQueryState(authQuery.queryKey);
  const isStale = !cached?.dataUpdatedAt || Date.now() - cached.dataUpdatedAt > 60_000;
  const { user, error } = isStale
    ? await context.queryClient.fetchQuery({ ...authQuery, staleTime: 0 })
    : await context.queryClient.ensureQueryData(authQuery);
  if (user) return { user };
  // Thrown rather than returned so the children's loaders never run without a user.
  if (error?.type === "user_not_registered") throw new NotRegisteredError(error.message);
  // A document navigation on purpose: an app served behind the platform login gets the
  // platform's /login, which reads from_url; the app's own /login page reads returnTo.
  throw redirect({ to: "/login", search: { returnTo: location.href, from_url: location.href }, reloadDocument: true });
}

export function AuthGateError({ error }) {
  return error instanceof NotRegisteredError ? <UserNotRegistered /> : <DefaultCatchBoundary error={error} />;
}