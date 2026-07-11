import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { CheckCircle2, Clock, LayoutGrid, Sparkles } from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { PageSpinner } from "@/components/ui/Spinner";
import { ErrorState } from "@/components/ui/ErrorState";
import { useAuth } from "@/hooks/useAuth";
import * as workspaceService from "@/services/workspaceService";
import { APP_ROUTES } from "@/constants/appRoutes";

export default function JoinWorkspacePage() {
  const { token } = useParams();
  const { isAuthenticated, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();

  const [info, setInfo] = useState(null);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [isJoining, setIsJoining] = useState(false);

  const load = useCallback(() => {
    setError(null);
    workspaceService
      .getInviteInfo(token)
      .then(setInfo)
      .catch((err) => setError(err.message));
  }, [token]);

  useEffect(() => {
    load();
  }, [load]);

  const handleJoin = async () => {
    setIsJoining(true);
    try {
      const data = await workspaceService.joinViaInvite(token);
      setResult(data);
      if (data.status === "approved") {
        navigate(APP_ROUTES.workspace(data.workspaceId), { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setIsJoining(false);
    }
  };

  if (isAuthLoading || (!info && !error)) return <PageSpinner />;

  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <Card className="w-full max-w-md p-8 text-center">
        <div className="mx-auto flex size-10 items-center justify-center rounded-lg bg-primary text-primary-foreground">
          <Sparkles className="size-5" aria-hidden="true" />
        </div>

        {error && <ErrorState className="mt-6" description={error} onRetry={load} />}

        {!error && info && !result && (
          <>
            <h1 className="mt-5 text-xl font-semibold text-foreground">
              You've been invited to
            </h1>
            <p className="mt-1 flex items-center justify-center gap-1.5 text-lg font-semibold text-primary">
              <LayoutGrid className="size-4" aria-hidden="true" />
              {info.workspaceName}
            </p>

            {isAuthenticated ? (
              <>
                <p className="mt-3 text-sm text-muted-foreground">
                  The workspace admin will approve your request and assign your role.
                </p>
                <Button className="mt-6 w-full" isLoading={isJoining} onClick={handleJoin}>
                  Request to join
                </Button>
              </>
            ) : (
              <>
                <p className="mt-3 text-sm text-muted-foreground">
                  Sign in or create an account to request access.
                </p>
                <div className="mt-6 flex flex-col gap-2">
                  <Link
                    to={APP_ROUTES.login}
                    state={{ from: { pathname: `/join/${token}` } }}
                    className={buttonVariants({ className: "w-full" })}
                  >
                    Sign in
                  </Link>
                  <Link
                    to={APP_ROUTES.register}
                    state={{ from: { pathname: `/join/${token}` } }}
                    className={buttonVariants({ variant: "outline", className: "w-full" })}
                  >
                    Create an account
                  </Link>
                </div>
              </>
            )}
          </>
        )}

        {result?.status === "pending" && (
          <>
            <Clock className="mx-auto mt-6 size-8 text-warning" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-semibold text-foreground">Request sent</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Waiting for the workspace admin to approve you. You'll see it appear in your
              workspace list as soon as they do.
            </p>
            <Link
              to={APP_ROUTES.dashboardHome}
              className={buttonVariants({ variant: "outline", className: "mt-6" })}
            >
              Go to your workspaces
            </Link>
          </>
        )}

        {result?.status === "approved" && (
          <>
            <CheckCircle2 className="mx-auto mt-6 size-8 text-success" aria-hidden="true" />
            <h2 className="mt-3 text-lg font-semibold text-foreground">You're in</h2>
            <p className="mt-2 text-sm text-muted-foreground">Taking you to the workspace…</p>
          </>
        )}
      </Card>
    </div>
  );
}
