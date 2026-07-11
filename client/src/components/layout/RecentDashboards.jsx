import { useEffect, useState } from "react";
import { NavLink, useParams } from "react-router-dom";
import { LayoutDashboard } from "lucide-react";
import * as dashboardService from "@/services/dashboardService";
import { Skeleton } from "@/components/ui/Skeleton";
import { APP_ROUTES } from "@/constants/appRoutes";
import { cn } from "@/utils/cn";

// Server already returns Dashboard.find({workspaceId}).sort({updatedAt:-1}),
// so "recent" here is just "however the backend ordered them" — no
// client-side re-sorting needed.
export function RecentDashboards() {
  const { workspaceId, dashboardId: activeDashboardId } = useParams();
  const [dashboards, setDashboards] = useState(null);

  // Also re-runs on activeDashboardId: creating a dashboard navigates
  // straight into its editor, and without that dependency this list kept
  // showing "no dashboards yet" after the very first one was created.
  useEffect(() => {
    if (!workspaceId) {
      setDashboards(null);
      return;
    }
    let cancelled = false;
    dashboardService
      .listDashboards(workspaceId)
      .then((data) => !cancelled && setDashboards(data))
      .catch(() => !cancelled && setDashboards([]));
    return () => {
      cancelled = true;
    };
  }, [workspaceId, activeDashboardId]);

  if (!workspaceId) return null;

  return (
    <div>
      <p className="px-2 text-xs font-semibold uppercase tracking-wide text-faint-foreground">
        Recent dashboards
      </p>
      <div className="mt-2 space-y-0.5">
        {dashboards === null &&
          Array.from({ length: 3 }).map((_, i) => (
            <Skeleton key={i} className="mx-2 h-8" />
          ))}

        {dashboards?.length === 0 && (
          <p className="px-2 py-1.5 text-sm text-faint-foreground">No dashboards yet</p>
        )}

        {dashboards?.slice(0, 6).map((dashboard) => (
          <NavLink
            key={dashboard._id}
            to={APP_ROUTES.dashboardEditor(workspaceId, dashboard._id)}
            className={cn(
              "flex items-center gap-2 rounded-lg px-2 py-1.5 text-sm transition-colors",
              dashboard._id === activeDashboardId
                ? "bg-primary-wash text-primary"
                : "text-muted-foreground hover:bg-muted hover:text-foreground"
            )}
          >
            <LayoutDashboard className="size-3.5 shrink-0" aria-hidden="true" />
            <span className="truncate">{dashboard.name}</span>
          </NavLink>
        ))}
      </div>
    </div>
  );
}
