import { Link, Outlet } from "react-router-dom";
import { Sparkles } from "lucide-react";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { APP_ROUTES } from "@/constants/appRoutes";

export function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col justify-between p-6 sm:p-10">
      <div className="flex items-center justify-between">
        <Link to={APP_ROUTES.home} className="flex items-center gap-2 font-semibold">
          <span className="flex size-8 items-center justify-center rounded-lg bg-primary text-primary-foreground">
            <Sparkles className="size-4" aria-hidden="true" />
          </span>
          DataViz
        </Link>
        <ThemeToggle />
      </div>

      <div className="mx-auto w-full max-w-sm py-16">
        <Outlet />
      </div>

      <p className="text-center text-sm text-muted-foreground">
        &copy; {new Date().getFullYear()} DataViz. All rights reserved.
      </p>
    </div>
  );
}
