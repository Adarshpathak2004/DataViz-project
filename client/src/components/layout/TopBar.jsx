import { useRef, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { Menu, Search } from "lucide-react";
import { useWorkspaceList } from "@/hooks/useWorkspaceList";
import { useWorkspaceRole } from "@/hooks/useWorkspaceRole";
import { useClickOutside } from "@/hooks/useClickOutside";
import { NotificationsBell } from "./NotificationsBell";
import { ProfileMenu } from "./ProfileMenu";
import { ThemeToggle } from "@/components/ui/ThemeToggle";
import { ChatWidget } from "@/components/collaboration/ChatWidget";
import { APP_ROUTES } from "@/constants/appRoutes";

function WorkspaceSearch() {
  const { workspaces } = useWorkspaceList();
  const navigate = useNavigate();
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  const results =
    query.trim().length > 0
      ? (workspaces || []).filter((w) => w.name.toLowerCase().includes(query.trim().toLowerCase()))
      : [];

  return (
    <div ref={containerRef} className="relative w-full max-w-sm">
      <Search
        className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-faint-foreground"
        aria-hidden="true"
      />
      <input
        type="search"
        value={query}
        onChange={(e) => {
          setQuery(e.target.value);
          setIsOpen(true);
        }}
        onFocus={() => setIsOpen(true)}
        placeholder="Search workspaces…"
        className="h-9 w-full rounded-lg border border-border bg-background-subtle pl-9 pr-3 text-sm text-foreground placeholder:text-faint-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
      />

      {isOpen && query.trim().length > 0 && (
        <div className="absolute left-0 top-full z-40 mt-2 w-full rounded-xl border border-border bg-card p-1.5 shadow-popover">
          {results.length === 0 ? (
            <p className="px-2.5 py-2 text-sm text-muted-foreground">No workspaces match "{query}"</p>
          ) : (
            results.map((workspace) => (
              <button
                key={workspace._id}
                type="button"
                onClick={() => {
                  setQuery("");
                  setIsOpen(false);
                  navigate(APP_ROUTES.workspace(workspace._id));
                }}
                className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-sm text-foreground hover:bg-muted"
              >
                {workspace.name}
              </button>
            ))
          )}
        </div>
      )}
    </div>
  );
}

export function TopBar({ onOpenSidebar }) {
  const { workspaceId } = useParams();
  const role = useWorkspaceRole(workspaceId);

  return (
    <header className="flex items-center gap-3 border-b border-border bg-background px-4 py-3 lg:px-6">
      <button
        type="button"
        onClick={onOpenSidebar}
        className="flex size-9 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted lg:hidden"
        aria-label="Open sidebar"
      >
        <Menu className="size-4" aria-hidden="true" />
      </button>

      <WorkspaceSearch />

      <div className="ml-auto flex items-center gap-1.5">
        <ChatWidget workspaceId={workspaceId} role={role} />
        <NotificationsBell />
        <ThemeToggle />
        <ProfileMenu />
      </div>
    </header>
  );
}
