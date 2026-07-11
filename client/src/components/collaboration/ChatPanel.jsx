import { useEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Spinner } from "@/components/ui/Spinner";
import { useAuth } from "@/hooks/useAuth";
import { useSocket } from "@/hooks/useSocket";
import { SOCKET_EVENTS } from "@/constants/socketEvents";
import { canEdit } from "@/constants/roles";
import * as chatService from "@/services/chatService";

const QUICK_EMOJI = ["👍", "🎉", "❤️", "😂", "😮", "👀", "🚀", "✅"];
const TYPING_IDLE_MS = 2500;

function timeLabel(iso) {
  return new Date(iso).toLocaleTimeString(undefined, { hour: "numeric", minute: "2-digit" });
}

export function ChatPanel({ workspaceId, role, onClose }) {
  const { user } = useAuth();
  const { socket } = useSocket();
  const canSend = canEdit(role);
  const [messages, setMessages] = useState(null);
  const [draft, setDraft] = useState("");
  const [typingUsers, setTypingUsers] = useState([]);
  const listRef = useRef(null);
  const typingTimeoutRef = useRef(null);
  const stopTypingTimersRef = useRef(new Map());

  useEffect(() => {
    chatService.getChatHistory(workspaceId).then(setMessages).catch(() => setMessages([]));
  }, [workspaceId]);

  useEffect(() => {
    if (!socket) return;

    const handleReceive = (message) => {
      // Deduped defensively: a socket reconnect mid-session can leave a
      // brief window where an event is delivered more than once (same
      // underlying class of issue as the dataset/annotation echo races
      // fixed earlier), and unlike those, chat has no separate "optimistic"
      // path to reconcile against — just refuse a second copy of one _id.
      setMessages((prev) => (prev.some((m) => m._id === message._id) ? prev : [...(prev || []), message]));
    };
    const handleTyping = ({ userId, name }) => {
      if (userId === user?._id) return;
      setTypingUsers((prev) => (prev.some((u) => u.userId === userId) ? prev : [...prev, { userId, name }]));

      clearTimeout(stopTypingTimersRef.current.get(userId));
      const timer = setTimeout(() => {
        setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
      }, TYPING_IDLE_MS + 500);
      stopTypingTimersRef.current.set(userId, timer);
    };
    const handleStopTyping = ({ userId }) => {
      setTypingUsers((prev) => prev.filter((u) => u.userId !== userId));
      clearTimeout(stopTypingTimersRef.current.get(userId));
    };

    socket.on(SOCKET_EVENTS.RECEIVE_MESSAGE, handleReceive);
    socket.on(SOCKET_EVENTS.TYPING, handleTyping);
    socket.on(SOCKET_EVENTS.STOP_TYPING, handleStopTyping);
    return () => {
      socket.off(SOCKET_EVENTS.RECEIVE_MESSAGE, handleReceive);
      socket.off(SOCKET_EVENTS.TYPING, handleTyping);
      socket.off(SOCKET_EVENTS.STOP_TYPING, handleStopTyping);
    };
  }, [socket, user?._id]);

  useEffect(() => {
    listRef.current?.scrollTo({ top: listRef.current.scrollHeight, behavior: "smooth" });
  }, [messages, typingUsers]);

  const handleDraftChange = (value) => {
    setDraft(value);
    if (!socket) return;
    socket.emit(SOCKET_EVENTS.TYPING, { workspaceId });
    clearTimeout(typingTimeoutRef.current);
    typingTimeoutRef.current = setTimeout(() => {
      socket.emit(SOCKET_EVENTS.STOP_TYPING, { workspaceId });
    }, TYPING_IDLE_MS);
  };

  const handleSend = (e) => {
    e.preventDefault();
    const text = draft.trim();
    if (!text || !socket || !canSend) return;
    socket.emit(SOCKET_EVENTS.SEND_MESSAGE, { workspaceId, message: text });
    socket.emit(SOCKET_EVENTS.STOP_TYPING, { workspaceId });
    clearTimeout(typingTimeoutRef.current);
    setDraft("");
  };

  return (
    <>
      <div className="fixed inset-0 z-40 bg-foreground/20" onClick={onClose} aria-hidden="true" />
      <div className="fixed inset-y-0 right-0 z-50 flex w-full max-w-sm flex-col border-l border-border bg-card shadow-popover">
        <div className="flex items-center justify-between border-b border-border px-4 py-3">
          <p className="font-semibold text-foreground">Workspace chat</p>
          <button
            type="button"
            onClick={onClose}
            className="flex size-8 items-center justify-center rounded-lg text-muted-foreground hover:bg-muted"
            aria-label="Close chat"
          >
            <X className="size-4" />
          </button>
        </div>

        <div ref={listRef} className="flex-1 space-y-3 overflow-y-auto scrollbar-thin p-4">
          {messages === null && (
            <div className="flex h-full items-center justify-center">
              <Spinner />
            </div>
          )}
          {messages?.length === 0 && (
            <p className="mt-8 text-center text-sm text-muted-foreground">
              No messages yet — say hello to your team.
            </p>
          )}
          {messages?.map((msg) => {
            const isMine = msg.sender?._id === user?._id;
            return (
              <div key={msg._id} className={`flex gap-2 ${isMine ? "flex-row-reverse" : ""}`}>
                <Avatar name={msg.sender?.name} src={msg.sender?.profilePicture} size="sm" />
                <div className={`max-w-[75%] ${isMine ? "text-right" : ""}`}>
                  <p className="text-xs text-muted-foreground">
                    {isMine ? "You" : msg.sender?.name} · {timeLabel(msg.createdAt)}
                  </p>
                  <p
                    className={`mt-0.5 inline-block rounded-lg px-3 py-1.5 text-sm ${
                      isMine ? "bg-primary text-primary-foreground" : "bg-muted text-foreground"
                    }`}
                  >
                    {msg.message}
                  </p>
                </div>
              </div>
            );
          })}
          {typingUsers.length > 0 && (
            <p className="text-xs italic text-muted-foreground">
              {typingUsers.map((u) => u.name).join(", ")} {typingUsers.length === 1 ? "is" : "are"} typing…
            </p>
          )}
        </div>

        <div className="border-t border-border p-3">
          {canSend ? (
            <>
              <div className="mb-2 flex gap-1">
                {QUICK_EMOJI.map((emoji) => (
                  <button
                    key={emoji}
                    type="button"
                    onClick={() => handleDraftChange(draft + emoji)}
                    className="flex size-7 items-center justify-center rounded-lg text-base hover:bg-muted"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
              <form onSubmit={handleSend} className="flex gap-2">
                <input
                  value={draft}
                  onChange={(e) => handleDraftChange(e.target.value)}
                  placeholder="Message the workspace…"
                  className="h-10 flex-1 rounded-lg border border-border bg-background-subtle px-3 text-sm text-foreground placeholder:text-faint-foreground focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30"
                />
                <button
                  type="submit"
                  disabled={!draft.trim()}
                  className="rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground disabled:opacity-50"
                >
                  Send
                </button>
              </form>
            </>
          ) : (
            <p className="text-center text-xs text-muted-foreground">
              Viewers can read this chat but can't send messages.
            </p>
          )}
        </div>
      </div>
    </>
  );
}
