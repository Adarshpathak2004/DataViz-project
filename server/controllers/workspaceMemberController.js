import mongoose from 'mongoose';
import Workspace from '../models/workspace.js';
import WorkspaceMember from '../models/workspaceMember.js';
import WorkspaceInvite from '../models/workspaceInvite.js';
import User from '../models/user.js';
import { getWorkspaceRole } from '../utils/workspaceAccess.js';

// POST /api/workspace/:workspaceId/invite  (admin only)
// Creates (or reuses) a shareable invite link for the workspace.
export const createInvite = async (req, res) => {
    try {
        const { workspaceId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
            return res.status(400).json({ success: false, message: 'Invalid workspace id' });
        }

        const role = await getWorkspaceRole(workspaceId, req.userId);
        if (role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Only the workspace admin can create invite links' });
        }

        let invite = await WorkspaceInvite.findOne({ workspaceId });
        if (!invite) {
            invite = await WorkspaceInvite.create({ workspaceId, createdBy: req.userId });
        }

        const clientUrl = process.env.CLIENT_URL || 'http://localhost:5173';
        return res.status(200).json({
            success: true,
            token: invite.token,
            inviteLink: `${clientUrl}/join/${invite.token}`,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/workspace/invite/:token  (public — used to show "you're joining X" before/after login)
export const getInviteInfo = async (req, res) => {
    try {
        const { token } = req.params;
        const invite = await WorkspaceInvite.findOne({ token }).populate('workspaceId', 'name');
        if (!invite || !invite.workspaceId) {
            return res.status(404).json({ success: false, message: 'This invite link is invalid or has expired' });
        }
        return res.status(200).json({
            success: true,
            workspaceId: invite.workspaceId._id,
            workspaceName: invite.workspaceId.name,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/workspace/invite/:token/join  (requires auth)
// Registers a join request for the authenticated user; the workspace admin
// must approve it (assigning Viewer or Editor) before it grants any access.
export const joinViaInvite = async (req, res) => {
    try {
        const { token } = req.params;
        const invite = await WorkspaceInvite.findOne({ token });
        if (!invite) {
            return res.status(404).json({ success: false, message: 'This invite link is invalid or has expired' });
        }

        const workspaceId = invite.workspaceId;
        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) {
            return res.status(404).json({ success: false, message: 'Workspace not found' });
        }

        // The creator opening their own invite link is already the admin.
        if (String(workspace.createdBy) === String(req.userId)) {
            return res.status(200).json({ success: true, status: 'approved', role: 'admin', workspaceId });
        }

        let membership = await WorkspaceMember.findOne({ workspaceId, userId: req.userId });
        if (membership) {
            return res.status(200).json({ success: true, status: membership.status, role: membership.role, workspaceId });
        }

        membership = await WorkspaceMember.create({ workspaceId, userId: req.userId, status: 'pending' });

        const user = await User.findById(req.userId).select('name email');
        const io = req.app.get('io');
        if (io) {
            io.to(String(workspaceId)).emit('workspace:joinRequest', {
                workspaceId: String(workspaceId),
                memberId: membership._id,
                userId: req.userId,
                userName: user?.name || 'Someone',
                userEmail: user?.email,
            });
        }

        return res.status(201).json({
            success: true,
            status: 'pending',
            message: 'Join request sent — waiting for the workspace admin to approve it',
            workspaceId,
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/workspace/:workspaceId/my-role/:userId
// Read-only role lookup used by the frontend to show/hide Viewer-restricted
// controls (create/edit/delete chart & dashboard buttons, "Create Workspace").
export const getMyRole = async (req, res) => {
    try {
        const { workspaceId, userId } = req.params;
        const role = await getWorkspaceRole(workspaceId, userId);
        return res.status(200).json({ success: true, role });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/workspace/:workspaceId/members  (any approved member)
export const listMembers = async (req, res) => {
    try {
        const { workspaceId } = req.params;
        const role = await getWorkspaceRole(workspaceId, req.userId);
        if (!role) {
            return res.status(403).json({ success: false, message: 'You do not have access to this workspace' });
        }

        const workspace = await Workspace.findById(workspaceId).populate('createdBy', 'name email profilePicture');
        const members = await WorkspaceMember.find({ workspaceId, status: 'approved' }).populate('userId', 'name email profilePicture');

        return res.status(200).json({
            success: true,
            members: [
                {
                    userId: workspace.createdBy._id,
                    name: workspace.createdBy.name,
                    email: workspace.createdBy.email,
                    profilePicture: workspace.createdBy.profilePicture,
                    role: 'admin',
                },
                ...members.map((m) => ({
                    userId: m.userId._id,
                    name: m.userId.name,
                    email: m.userId.email,
                    profilePicture: m.userId.profilePicture,
                    role: m.role,
                })),
            ],
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/workspace/:workspaceId/join-requests  (admin only)
export const listJoinRequests = async (req, res) => {
    try {
        const { workspaceId } = req.params;
        const role = await getWorkspaceRole(workspaceId, req.userId);
        if (role !== 'admin') {
            return res.status(403).json({ success: false, message: 'Only the workspace admin can view join requests' });
        }

        const requests = await WorkspaceMember.find({ workspaceId, status: 'pending' }).populate('userId', 'name email');
        return res.status(200).json({
            success: true,
            requests: requests.map((r) => ({
                memberId: r._id,
                userId: r.userId._id,
                name: r.userId.name,
                email: r.userId.email,
                invitedAt: r.invitedAt,
            })),
        });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/workspace/:workspaceId/members/:userId/respond  (admin only)
// body: { action: 'approve' | 'reject', role?: 'viewer' | 'editor' }
export const respondToJoinRequest = async (req, res) => {
    try {
        const { workspaceId, userId } = req.params;
        const { action, role } = req.body;

        const adminRole = await getWorkspaceRole(workspaceId, req.userId);
        if (adminRole !== 'admin') {
            return res.status(403).json({ success: false, message: 'Only the workspace admin can approve or reject members' });
        }

        if (!['approve', 'reject'].includes(action)) {
            return res.status(400).json({ success: false, message: 'action must be "approve" or "reject"' });
        }
        if (action === 'approve' && !['viewer', 'editor'].includes(role)) {
            return res.status(400).json({ success: false, message: 'role must be "viewer" or "editor" when approving' });
        }

        const membership = await WorkspaceMember.findOne({ workspaceId, userId });
        if (!membership) {
            return res.status(404).json({ success: false, message: 'Join request not found' });
        }

        membership.status = action === 'approve' ? 'approved' : 'rejected';
        if (action === 'approve') membership.role = role;
        membership.respondedAt = new Date();
        await membership.save();

        if (action === 'approve') {
            await Workspace.findByIdAndUpdate(workspaceId, { $addToSet: { members: userId } });
        }

        const io = req.app.get('io');
        if (io) {
            io.to(String(workspaceId)).emit('workspace:membershipResolved', {
                workspaceId,
                userId,
                status: membership.status,
                role: membership.role,
            });
        }

        return res.status(200).json({ success: true, membership });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// POST /api/workspace/:workspaceId/leave  (any approved non-admin member)
// The workspace creator is always "admin" and has no ownership-transfer
// path, so they can't leave their own workspace — only delete it.
export const leaveWorkspace = async (req, res) => {
    try {
        const { workspaceId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
            return res.status(400).json({ success: false, message: 'Invalid workspace id' });
        }

        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) {
            return res.status(404).json({ success: false, message: 'Workspace not found' });
        }

        if (String(workspace.createdBy) === String(req.userId)) {
            return res.status(403).json({
                success: false,
                message: 'The workspace admin cannot leave — delete the workspace instead',
            });
        }

        const membership = await WorkspaceMember.findOneAndDelete({
            workspaceId,
            userId: req.userId,
            status: 'approved',
        });
        if (!membership) {
            return res.status(404).json({ success: false, message: 'You are not a member of this workspace' });
        }

        await Workspace.findByIdAndUpdate(workspaceId, { $pull: { members: req.userId } });

        const io = req.app.get('io');
        if (io) {
            io.to(String(workspaceId)).emit('workspace:memberLeft', {
                workspaceId,
                userId: req.userId,
            });
        }

        return res.status(200).json({ success: true, message: 'You have left the workspace' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE /api/workspace/:workspaceId/members/:userId  (admin only)
export const removeMember = async (req, res) => {
    try {
        const { workspaceId, userId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
            return res.status(400).json({ success: false, message: 'Invalid workspace id' });
        }

        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) {
            return res.status(404).json({ success: false, message: 'Workspace not found' });
        }

        const adminRole = await getWorkspaceRole(workspaceId, req.userId);
        if (adminRole !== 'admin') {
            return res.status(403).json({ success: false, message: 'Only the workspace admin can remove members' });
        }

        if (String(workspace.createdBy) === String(userId)) {
            return res.status(400).json({ success: false, message: 'The workspace admin cannot be removed' });
        }

        const membership = await WorkspaceMember.findOneAndDelete({
            workspaceId,
            userId,
            status: 'approved',
        });
        if (!membership) {
            return res.status(404).json({ success: false, message: 'Member not found' });
        }

        await Workspace.findByIdAndUpdate(workspaceId, { $pull: { members: userId } });

        const io = req.app.get('io');
        if (io) {
            io.to(String(workspaceId)).emit('workspace:memberRemoved', { workspaceId, userId });
        }

        return res.status(200).json({ success: true, message: 'Member removed' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
