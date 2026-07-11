import { NavLink, useParams } from "react-router-dom";
import { Database, LayoutGrid, Sparkles, X } from "lucide-react";
import { WorkspaceSwitcher } from "./WorkspaceSwitcher";
import { RecentDashboards } from "./RecentDashboards";
import { APP_ROUTES } from "@/constants/appRoutes";
import { cn } from "@/utils/cn";

function NavItem({ to, icon: Icon, children, end }) {
  return (
    <NavLink
      to={to}
      end={end}
      className={({ isActive }) =>
        cn(
          "flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-sm font-medium transition-colors",
          isActive
            ? "bg-primary-wash text-primary"
            : "text-muted-foreground hover:bg-muted hover:text-foreground"
        )
      }
    >
      <Icon className="size-4 shrink-0" aria-hidden="true" />
      {children}
    </NavLink>
  );
}

export function Sidebar({ isOpen, onClose }) {
  const { workspaceId } = useParams();

  return (
    <>
      {isOpen && (
        <div
          className="fixed inset-0 z-30 bg-foreground/40 lg:hidden"
          onClick={onClose}
          aria-hidden="true"
        />
      )}

      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r border-border bg-card p-4 transition-transform lg:static lg:translate-x-0",
          isOpen ? "translate-x-0" : "-translate-x-full"
        )}
      >
        <div className="flex items-center justify-between">
          <NavLink to={APP_ROUTES.home} className="flex items-center gap-2 font-semibold text-foreground">
            <span className="flex size-7 items-center justify-center rounded-lg bg-primary text-primary-foreground">
              <Sparkles className="size-3.5" aria-hidden="true" />
            </span>
            DataViz
          </NavLink>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
            aria-label="Close sidebar"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="mt-5">
          <WorkspaceSwitcher />
        </div>

        {workspaceId && (
          <nav className="mt-5 space-y-0.5">
            <NavItem to={APP_ROUTES.workspace(workspaceId)} icon={LayoutGrid} end>
              Overview
            </NavItem>
            <NavItem to={APP_ROUTES.datasets(workspaceId)} icon={Database}>
              Datasets
            </NavItem>
          </nav>
        )}

        <div className="mt-6 flex-1 overflow-y-auto scrollbar-thin">
          <RecentDashboards />
        </div>
      </aside>
    </>
  );
}
