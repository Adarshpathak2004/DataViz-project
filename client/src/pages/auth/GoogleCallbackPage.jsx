import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import toast from "react-hot-toast";
import { PageSpinner } from "@/components/ui/Spinner";
import { useAuth } from "@/hooks/useAuth";
import { setToken } from "@/utils/tokenStorage";
import { APP_ROUTES } from "@/constants/appRoutes";

// The backend's Google OAuth callback (server/controllers/auth.controller.js
// handleGoogleCallback) redirects here with `?token=` after a successful
// sign-in — see server/.env CLIENT_URL. This page's only job is to pick that
// token up, hydrate the session, and get the user into the app.
export default function GoogleCallbackPage() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refresh } = useAuth();

  useEffect(() => {
    const token = searchParams.get("token");
    if (!token) {
      toast.error("Google sign-in didn't return a token");
      navigate(APP_ROUTES.login, { replace: true });
      return;
    }

    setToken(token, true);
    refresh().then(() => {
      toast.success("Signed in with Google");
      navigate(APP_ROUTES.dashboardHome, { replace: true });
    });
  }, [searchParams, navigate, refresh]);

  return <PageSpinner />;
}
