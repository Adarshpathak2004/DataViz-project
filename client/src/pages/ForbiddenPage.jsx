import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/Button";
import { APP_ROUTES } from "@/constants/appRoutes";

export default function ForbiddenPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <p className="text-sm font-semibold text-danger">403</p>
      <h1 className="text-3xl font-semibold text-foreground">You don't have access to this</h1>
      <p className="max-w-sm text-muted-foreground">
        Your role in this workspace doesn't allow this action. Ask a workspace admin for access.
      </p>
      <Link to={APP_ROUTES.dashboardHome} className={buttonVariants({ className: "mt-2" })}>
        Back to your workspaces
      </Link>
    </div>
  );
}
