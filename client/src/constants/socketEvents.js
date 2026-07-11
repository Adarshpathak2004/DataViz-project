// Exact event names the backend registers — see server/socket/chat.socket.js
// and server/socket/chart.socket.js. Two more events (workspace:joinRequest,
// workspace:membershipResolved, doc:updated) are emitted directly from REST
// controllers via req.app.get('io'), not from a socket.on() handler, but
// they arrive on this same connection.
export const SOCKET_EVENTS = {
  // presence / chat — chat.socket.js
  JOIN_WORKSPACE: "joinWorkspace",
  LEAVE_WORKSPACE: "leaveWorkspace",
  USER_JOINED: "userJoined",
  USER_LEFT: "userLeft",
  SEND_MESSAGE: "sendMessage",
  RECEIVE_MESSAGE: "receiveMessage",
  TYPING: "typing",
  STOP_TYPING: "stopTyping",

  // dashboard / chart collaboration — chart.socket.js
  JOIN_DASHBOARD: "joinDashboard",
  LEAVE_DASHBOARD: "leaveDashboard",
  CHART_CREATED: "chart:created",
  CHART_UPDATED: "chart:updated",
  CHART_DELETED: "chart:deleted",
  CHART_FILTER_UPDATED: "chart:filterUpdated",
  CHART_TYPE_CHANGED: "chart:typeChanged",
  CHART_EDITING: "chart:editing",
  CHART_STOP_EDITING: "chart:stopEditing",

  // emitted from REST controllers, not socket handlers
  WORKSPACE_JOIN_REQUEST: "workspace:joinRequest",
  WORKSPACE_MEMBERSHIP_RESOLVED: "workspace:membershipResolved",
  WORKSPACE_MEMBER_LEFT: "workspace:memberLeft",
  WORKSPACE_MEMBER_REMOVED: "workspace:memberRemoved",
  WORKSPACE_DELETED: "workspace:deleted",
  DOC_UPDATED: "doc:updated",
  DATASET_UPLOADED: "dataset:uploaded",
  DATASET_DELETED: "dataset:deleted",
  DATASET_RENAMED: "dataset:renamed",
  DASHBOARD_UPDATED: "dashboard:updated",
  ANNOTATION_ADDED: "annotation:added",
  ANNOTATION_DELETED: "annotation:deleted",
};
