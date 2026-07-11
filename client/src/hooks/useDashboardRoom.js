import { useCallback, useEffect, useState } from "react";
import { useSocket } from "./useSocket";
import { SOCKET_EVENTS } from "@/constants/socketEvents";

// Joins the dashboard-scoped Socket.IO room (separate from the workspace
// room — see server/socket/chart.socket.js) and tracks who's currently
// editing which chart, so ChartCard can show a soft lock. The backend only
// ever broadcasts these to other sockets (socket.to, not io.to), so the
// editor never sees their own lock badge.
export function useDashboardRoom(dashboardId) {
  const { socket, isConnected } = useSocket();
  const [editingByChartId, setEditingByChartId] = useState({});

  useEffect(() => {
    setEditingByChartId({});
    if (!socket || !isConnected || !dashboardId) return;

    socket.emit(SOCKET_EVENTS.JOIN_DASHBOARD, dashboardId);

    const handleEditing = ({ chartId, user }) => {
      setEditingByChartId((prev) => ({ ...prev, [chartId]: user.name }));
    };
    const handleStopEditing = ({ chartId }) => {
      setEditingByChartId((prev) => {
        const next = { ...prev };
        delete next[chartId];
        return next;
      });
    };

    socket.on(SOCKET_EVENTS.CHART_EDITING, handleEditing);
    socket.on(SOCKET_EVENTS.CHART_STOP_EDITING, handleStopEditing);

    return () => {
      socket.emit(SOCKET_EVENTS.LEAVE_DASHBOARD, dashboardId);
      socket.off(SOCKET_EVENTS.CHART_EDITING, handleEditing);
      socket.off(SOCKET_EVENTS.CHART_STOP_EDITING, handleStopEditing);
    };
  }, [socket, isConnected, dashboardId]);

  const startEditing = useCallback(
    (chartId) => socket?.emit(SOCKET_EVENTS.CHART_EDITING, { dashboardId, chartId }),
    [socket, dashboardId]
  );
  const stopEditing = useCallback(
    (chartId) => socket?.emit(SOCKET_EVENTS.CHART_STOP_EDITING, { dashboardId, chartId }),
    [socket, dashboardId]
  );

  return { editingByChartId, startEditing, stopEditing };
}
