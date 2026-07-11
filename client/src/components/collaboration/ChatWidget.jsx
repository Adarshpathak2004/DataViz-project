import { useEffect, useState } from "react";
import { MessageSquare } from "lucide-react";
import { ChatPanel } from "./ChatPanel";
import { useSocket } from "@/hooks/useSocket";
import { useAuth } from "@/hooks/useAuth";
import { SOCKET_EVENTS } from "@/constants/socketEvents";

export function ChatWidget({ workspaceId, role }) {
  const { socket } = useSocket();
  const { user } = useAuth();
  const [isOpen, setIsOpen] = useState(false);
  const [unreadCount, setUnreadCount] = useState(0);

  // Counts messages that arrive while the panel is closed — opening it
  // (ChatPanel fetches its own history separately) clears the badge.
  useEffect(() => {
    if (!socket || isOpen) return;
    const handleReceive = (message) => {
      if (message.sender?._id === user?._id) return;
      setUnreadCount((prev) => prev + 1);
    };
    socket.on(SOCKET_EVENTS.RECEIVE_MESSAGE, handleReceive);
    return () => socket.off(SOCKET_EVENTS.RECEIVE_MESSAGE, handleReceive);
  }, [socket, isOpen, user?._id]);

  if (!workspaceId) return null;

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setIsOpen(true);
          setUnreadCount(0);
        }}
        aria-label="Workspace chat"
        className="relative flex size-9 items-center justify-center rounded-lg text-muted-foreground transition-colors hover:bg-muted hover:text-foreground"
      >
        <MessageSquare className="size-4" aria-hidden="true" />
        {unreadCount > 0 && (
          <span className="absolute -right-0.5 -top-0.5 flex min-w-[16px] items-center justify-center rounded-full bg-danger px-1 text-[10px] font-semibold text-white">
            {unreadCount > 9 ? "9+" : unreadCount}
          </span>
        )}
      </button>

      {isOpen && <ChatPanel workspaceId={workspaceId} role={role} onClose={() => setIsOpen(false)} />}
    </>
  );
}
