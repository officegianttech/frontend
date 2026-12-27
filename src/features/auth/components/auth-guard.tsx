import { CircleNotch } from "@phosphor-icons/react";
import { Navigate, Outlet, useLocation, useSearchParams } from "react-router-dom";
import { useCurrentSession } from "@/features/auth/services";

export const AUTH_REDIRECT_QUERY = "redirect";

function SessionLoading() {
  return (
    <div className="flex min-h-svh flex-col items-center justify-center gap-3 px-6 text-center">
      <CircleNotch className="size-6 animate-spin text-primary" weight="bold" />
      <p className="text-sm text-muted-foreground">Checking your session</p>
    </div>
  );
}

export function RedirectIfAuthenticated() {
  const session = useCurrentSession();
  const [params] = useSearchParams();

  if (session.isPending) return <SessionLoading />;
  if (session.data?.user) {
    return (
      <Navigate
        to={postAuthPath(params.get(AUTH_REDIRECT_QUERY))}
        replace
      />
    );
  }

  return <Outlet />;
}

export function RequireMarketplaceAuth() {
  const location = useLocation();
  const session = useCurrentSession();

  if (session.isPending) return <SessionLoading />;
  if (session.isError) {
    return (
      <div className="flex min-h-svh items-center justify-center text-sm text-destructive">
        Could not check your session.
      </div>
    );
  }
  if (!session.data?.user) {
    const from = `${location.pathname}${location.search}`;
    return <Navigate to={loginPath(from)} replace />;
  }

  return <Outlet />;
}

export function postAuthPath(fromPathname?: string | null) {
  const path = fromPathname?.trim();
  if (
    path &&
    path.startsWith("/") &&
    !path.startsWith("//") &&
    !path.startsWith("/\\") &&
    !path.startsWith("/login") &&
    !path.startsWith("/signup") &&
    !path.startsWith("/forgot-password") &&
    !path.startsWith("/confirm-email")
  ) {
    if (path === "/marketplace" || path.startsWith("/marketplace/") || path.startsWith("/marketplace?")) {
      const rest = path.replace(/^\/marketplace/, "") || "/";
      if (rest.startsWith("?")) return `/${rest}`;
      return rest.startsWith("/") ? rest : `/${rest}`;
    }
    return path;
  }
  return "/";
}

export function loginPath(redirectTo?: string | null) {
  return withAuthRedirect("/login", redirectTo);
}

export function signupPath(redirectTo?: string | null) {
  return withAuthRedirect("/signup", redirectTo);
}

function withAuthRedirect(path: "/login" | "/signup", redirectTo?: string | null) {
  const next = postAuthPath(redirectTo);
  if (next === "/") {
    return path;
  }

  return `${path}?${AUTH_REDIRECT_QUERY}=${encodeURIComponent(next)}`;
}
