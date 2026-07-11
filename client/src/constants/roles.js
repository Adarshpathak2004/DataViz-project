// Workspace-scoped roles, resolved server-side per request (see
// server/utils/workspaceAccess.js). This is the ranking the backend
// enforces; keep it in sync so UI gating never promises more than the API
// will actually allow.
export const ROLES = {
  VIEWER: "viewer",
  EDITOR: "editor",
  ADMIN: "admin",
};

const ROLE_RANK = { [ROLES.VIEWER]: 1, [ROLES.EDITOR]: 2, [ROLES.ADMIN]: 3 };

export function roleSatisfies(role, minRole) {
  if (!role) return false;
  return (ROLE_RANK[role] || 0) >= (ROLE_RANK[minRole] || 0);
}

export function canEdit(role) {
  return roleSatisfies(role, ROLES.EDITOR);
}

export function isAdmin(role) {
  return role === ROLES.ADMIN;
}
