import Workspace from '../models/workspace.js';
import WorkspaceMember from '../models/workspaceMember.js';

const ROLE_RANK = { viewer: 1, editor: 2, admin: 3 };

// Resolves a user's effective role within a workspace:
// - the workspace creator is always "admin"
// - otherwise, an approved WorkspaceMember row determines the role
// - returns null if the user has no access at all
export async function getWorkspaceRole(workspaceId, userId) {
    if (!workspaceId || !userId) return null;

    const workspace = await Workspace.findById(workspaceId).select('createdBy');
    if (!workspace) return null;

    if (String(workspace.createdBy) === String(userId)) {
        return 'admin';
    }

    const membership = await WorkspaceMember.findOne({ workspaceId, userId, status: 'approved' });
    return membership ? membership.role : null;
}

// True if `role` meets or exceeds `minRole` in the viewer < editor < admin hierarchy.
export function roleSatisfies(role, minRole) {
    if (!role) return false;
    return (ROLE_RANK[role] || 0) >= (ROLE_RANK[minRole] || 0);
}

// Express middleware factory. Expects authMiddleware to have already set
// req.userId, and a workspaceId to be resolvable via `getWorkspaceIdFromReq`.
export function requireWorkspaceRole(minRole, getWorkspaceIdFromReq) {
    return async (req, res, next) => {
        try {
            const workspaceId = await getWorkspaceIdFromReq(req);
            if (!workspaceId) {
                return res.status(400).json({ success: false, message: 'Workspace could not be resolved for this request' });
            }
            const role = await getWorkspaceRole(workspaceId, req.userId);
            if (!roleSatisfies(role, minRole)) {
                return res.status(403).json({ success: false, message: `You need at least "${minRole}" access to this workspace` });
            }
            req.workspaceRole = role;
            next();
        } catch (error) {
            return res.status(500).json({ success: false, message: error.message });
        }
    };
}
