import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/hooks/useAuth";
import { PageSpinner } from "@/components/ui/Spinner";
import { APP_ROUTES } from "@/constants/appRoutes";

// Keeps an already-signed-in user from landing back on /login or /register.
export function PublicOnlyRoute() {
  const { isAuthenticated, isLoading } = useAuth();
  const location = useLocation();

  if (isLoading) return <PageSpinner />;

  if (isAuthenticated) {
    // Login/RegisterPage compute this same `state.from.pathname` (e.g. an
    // invite link's `/join/:token`) and navigate there themselves right
    // after a successful sign-in -- but that call races this component's
    // re-render off the same auth-state change. Redirecting to the same
    // destination here means whichever one "wins" the race still lands the
    // user in the right place, instead of this always winning with a
    // hardcoded dashboardHome and silently dropping where they meant to go.
    const redirectTo = location.state?.from?.pathname || APP_ROUTES.dashboardHome;
    return <Navigate to={redirectTo} replace />;
  }

  return <Outlet />;
}
