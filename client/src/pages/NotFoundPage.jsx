import { Link } from "react-router-dom";
import { buttonVariants } from "@/components/ui/Button";
import { APP_ROUTES } from "@/constants/appRoutes";

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
      <p className="text-sm font-semibold text-primary">404</p>
      <h1 className="text-3xl font-semibold text-foreground">Page not found</h1>
      <p className="max-w-sm text-muted-foreground">
        The page you're looking for doesn't exist or may have moved.
      </p>
      <Link to={APP_ROUTES.home} className={buttonVariants({ className: "mt-2" })}>
        Back to home
      </Link>
    </div>
  );
}
