import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { LogOut, Settings, User } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useClickOutside } from "@/hooks/useClickOutside";
import { Avatar } from "@/components/ui/Avatar";
import { APP_ROUTES } from "@/constants/appRoutes";

export function ProfileMenu() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  useClickOutside(containerRef, () => setIsOpen(false), isOpen);

  const handleLogout = async () => {
    setIsOpen(false);
    await logout();
    navigate(APP_ROUTES.home);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setIsOpen((v) => !v)}
        className="flex items-center gap-2 rounded-lg p-1 transition-colors hover:bg-muted"
        aria-label="Account menu"
      >
        <Avatar name={user?.name} src={user?.profilePicture} size="sm" />
      </button>

      {isOpen && (
        <div className="absolute right-0 top-full z-40 mt-2 w-56 rounded-xl border border-border bg-card p-1.5 shadow-popover">
          <div className="px-2.5 py-2">
            <p className="truncate text-sm font-medium text-foreground">{user?.name}</p>
            <p className="truncate text-xs text-muted-foreground">{user?.email}</p>
          </div>
          <div className="border-t border-border py-1">
            <Link
              to={APP_ROUTES.profile}
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-foreground hover:bg-muted"
            >
              <User className="size-4" aria-hidden="true" />
              Profile
            </Link>
            <Link
              to={APP_ROUTES.settings}
              onClick={() => setIsOpen(false)}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm text-foreground hover:bg-muted"
            >
              <Settings className="size-4" aria-hidden="true" />
              Settings
            </Link>
          </div>
          <div className="border-t border-border pt-1">
            <button
              type="button"
              onClick={handleLogout}
              className="flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm font-medium text-danger hover:bg-danger-wash"
            >
              <LogOut className="size-4" aria-hidden="true" />
              Sign out
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
