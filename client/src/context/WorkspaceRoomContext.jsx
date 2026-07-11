import { createContext, useEffect, useState } from "react";
import { useSocket } from "@/hooks/useSocket";
import { SOCKET_EVENTS } from "@/constants/socketEvents";

export const WorkspaceRoomContext = createContext({ onlineUsers: [], events: [] });

const MAX_EVENTS = 50;

// The single owner of "am I in this workspace's Socket.IO room" for the
// whole app. Everything shares one underlying socket connection (see
// SocketContext), so room membership can only have one owner — if two
// components each joined/left independently, one unmounting would kick the
// *socket* out of the room out from under the other. Mounted once in
// DashboardLayout; Sidebar, TopBar, and page content all read from here via
// useWorkspaceRoom() instead of managing their own subscription.
export function WorkspaceRoomProvider({ workspaceId, children }) {
  const { socket, isConnected } = useSocket();
  const [onlineUsers, setOnlineUsers] = useState([]);
  const [events, setEvents] = useState([]);

  useEffect(() => {
    setOnlineUsers([]);
    setEvents([]);

    if (!socket || !isConnected || !workspaceId) return;

    socket.emit(SOCKET_EVENTS.JOIN_WORKSPACE, workspaceId);

    const pushEvent = (type, message) => {
      setEvents((prev) =>
        [
          {
            id: `${Date.now()}-${Math.random().toString(36).slice(2)}`,
            type,
            message,
            timestamp: new Date().toISOString(),
          },
          ...prev,
        ].slice(0, MAX_EVENTS)
      );
    };

    const handleUserJoined = ({ userId, name }) => {
      setOnlineUsers((prev) => (prev.some((u) => u.userId === userId) ? prev : [...prev, { userId, name }]));
      pushEvent("presence", `${name} joined the workspace`);
    };
    const handleUserLeft = ({ userId, name }) => {
      setOnlineUsers((prev) => prev.filter((u) => u.userId !== userId));
      pushEvent("presence", `${name} left the workspace`);
    };
    const handleJoinRequest = ({ userName }) => pushEvent("member", `${userName} requested to join`);
    const handleMembershipResolved = ({ status, role }) =>
      pushEvent("member", `Join request ${status}${role ? ` as ${role}` : ""}`);
    const handleDocUpdated = ({ updatedByName }) => pushEvent("doc", `${updatedByName} updated the shared doc`);
    const handleMemberLeft = () => pushEvent("member", "A member left the workspace");
    const handleMemberRemoved = () => pushEvent("member", "A member was removed from the workspace");
    const handleDatasetUploaded = ({ dataset }) => pushEvent("dataset", `New dataset uploaded: ${dataset?.name || dataset?.OriginalfileName}`);
    const handleDatasetDeleted = () => pushEvent("dataset", "A dataset was deleted");
    const handleDatasetRenamed = ({ name }) => pushEvent("dataset", `A dataset was renamed to "${name}"`);
    const handleDashboardUpdated = ({ updatedByName }) => pushEvent("dashboard", `${updatedByName} updated a dashboard`);

    socket.on(SOCKET_EVENTS.USER_JOINED, handleUserJoined);
    socket.on(SOCKET_EVENTS.USER_LEFT, handleUserLeft);
    socket.on(SOCKET_EVENTS.WORKSPACE_JOIN_REQUEST, handleJoinRequest);
    socket.on(SOCKET_EVENTS.WORKSPACE_MEMBERSHIP_RESOLVED, handleMembershipResolved);
    socket.on(SOCKET_EVENTS.WORKSPACE_MEMBER_LEFT, handleMemberLeft);
    socket.on(SOCKET_EVENTS.WORKSPACE_MEMBER_REMOVED, handleMemberRemoved);
    socket.on(SOCKET_EVENTS.DOC_UPDATED, handleDocUpdated);
    socket.on(SOCKET_EVENTS.DATASET_UPLOADED, handleDatasetUploaded);
    socket.on(SOCKET_EVENTS.DATASET_DELETED, handleDatasetDeleted);
    socket.on(SOCKET_EVENTS.DATASET_RENAMED, handleDatasetRenamed);
    socket.on(SOCKET_EVENTS.DASHBOARD_UPDATED, handleDashboardUpdated);

    return () => {
      socket.emit(SOCKET_EVENTS.LEAVE_WORKSPACE, workspaceId);
      socket.off(SOCKET_EVENTS.USER_JOINED, handleUserJoined);
      socket.off(SOCKET_EVENTS.USER_LEFT, handleUserLeft);
      socket.off(SOCKET_EVENTS.WORKSPACE_JOIN_REQUEST, handleJoinRequest);
      socket.off(SOCKET_EVENTS.WORKSPACE_MEMBERSHIP_RESOLVED, handleMembershipResolved);
      socket.off(SOCKET_EVENTS.WORKSPACE_MEMBER_LEFT, handleMemberLeft);
      socket.off(SOCKET_EVENTS.WORKSPACE_MEMBER_REMOVED, handleMemberRemoved);
      socket.off(SOCKET_EVENTS.DOC_UPDATED, handleDocUpdated);
      socket.off(SOCKET_EVENTS.DATASET_UPLOADED, handleDatasetUploaded);
      socket.off(SOCKET_EVENTS.DATASET_DELETED, handleDatasetDeleted);
      socket.off(SOCKET_EVENTS.DATASET_RENAMED, handleDatasetRenamed);
      socket.off(SOCKET_EVENTS.DASHBOARD_UPDATED, handleDashboardUpdated);
    };
  }, [socket, isConnected, workspaceId]);

  return (
    <WorkspaceRoomContext.Provider value={{ onlineUsers, events }}>
      {children}
    </WorkspaceRoomContext.Provider>
  );
}
