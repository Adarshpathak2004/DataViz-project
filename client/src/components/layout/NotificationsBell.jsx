import { useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { Bell, Database, DoorOpen, FileText, LayoutDashboard, UserPlus } from "lucide-react";
import { useWorkspaceRoom } from "@/hooks/useWorkspaceRoom";
import { useClickOutside } from "@/hooks/useClickOutside";
import { cn } from "@/utils/cn";

const EVENT_ICON = {
  presence: DoorOpen,
  member: UserPlus,
  doc: FileText,
  dataset: Database,
  dashboard: LayoutDashboard,
};

function timeAgo(iso) {
  const seconds = Math.max(0, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (seconds < 60) return "just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  return `${hours}h ago`;
}

export function NotificationsBell() {
  const { workspaceId } = useParams();
  const { events } = useWorkspaceRoom();
  const [isOpen, setIsOpen] = useState(false);
  const [openedAt, setOpenedAt] = useState(null);
  const containerRef = useRef(null);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  const unreadCount = events.filter((e) => !openedAt || e.timestamp > openedAt).length;

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => {
          setIsOpen((v) => !v);
          if (!isOpen) setOpenedAt(new Date().toISOString());
        }}
        aria-label="Notifications"
        className="relative flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <Bell className="size-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute right-1.5 top-1.5 flex size-2 rounded-full bg-danger" />
        )}
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-40 mt-2 w-80 rounded-xl border border-border bg-card p-2 shadow-popover">
          <p className="px-2 py-1.5 text-xs font-semibold uppercase tracking-wide text-faint-foreground">
            Live activity
          </p>
          <div className="max-h-80 overflow-y-auto scrollbar-thin">
            {!workspaceId && (
              <p className="px-2 py-4 text-sm text-muted-foreground">
                Open a workspace to see live activity from your team.
              </p>
            )}
            {workspaceId && events.length === 0 && (
              <p className="px-2 py-4 text-sm text-muted-foreground">
                Nothing yet — activity from this workspace will show up here as it happens.
              </p>
            )}
            {events.map((event) => {
              const Icon = EVENT_ICON[event.type] || Bell;
              return (
                <div key={event.id} className={cn("flex items-start gap-2.5 rounded-lg px-2 py-2")}>
                  <span className="mt-0.5 flex size-6 shrink-0 items-center justify-center rounded-full bg-muted">
                    <Icon className="size-3.5 text-muted-foreground" aria-hidden="true" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm text-foreground">{event.message}</p>
                    <p className="text-xs text-faint-foreground">{timeAgo(event.timestamp)}</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
