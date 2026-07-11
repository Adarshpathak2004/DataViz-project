import User from '../models/user.js';
import Workspace from '../models/workspace.js';
import Dashboard from '../models/dashboard.js';
import Chart from '../models/Chart.js';
import Dataset from '../models/datasets.js';
import Doc from '../models/doc.js';
import Message from '../models/Message.js';
import WorkspaceMember from '../models/workspaceMember.js';
import WorkspaceInvite from '../models/workspaceInvite.js';
import cloudinary from '../config/cloudinary.config.js';
import { getWorkspaceRole } from '../utils/workspaceAccess.js';

// Any authenticated user can create a workspace — they become its admin
// (see utils/workspaceAccess.js: the workspace creator is always "admin").
// The User.role field is unrelated to workspace permissions; it's a legacy
// global field that defaults to "viewer" and is never elevated by any route,
// so gating workspace creation on it would make workspace creation
// impossible for every user.
export const createWorkspace = async (req, res) => {
    try {
        const userId = req.userId;

        const user = await User.findById(userId);
        if (!user) {
            return res.status(404).json({
                message: "User not found"
            })
        }

        const { name, description = "" } = req.body;

        if (!name) {
            return res.status(400).json({
                message: "Workspace name is required"
            })
        }

        
        const workspace = new Workspace({
            name,
            description,
            createdBy: userId,
            members: [userId],
            createdAt: new Date()

        })
        await workspace.save();
        res.status(201).json(workspace);
    } catch (error) {
        res.status(500).json({ message: "Error creating workspace", error });
    }
}


export const getWorkspace = async (req, res) => {
    const { workspaceId } = req.params;
    try {
        const workspace = await Workspace.findById(workspaceId);

        if (!workspace) {
            return res.status(404).json({
                message: "Workspace not found"
            })
        }

        const role = await getWorkspaceRole(workspaceId, req.userId);
        if (!role) {
            return res.status(403).json({
                message: "You do not have access to this workspace"
            })
        }

        return res.status(200).json({
            message: "Workspace found",
            workspace,
            role
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching workspace", error });
    }
}

export const deleteWorkspace = async (req, res) => {
    const { workspaceId } = req.params;
    const userId = req.userId;

    try {
        const workspace = await Workspace.findById(workspaceId);
        if (!workspace) {
            return res.status(404).json({
                message: "Workspace not found"
            })
        }

        if (String(workspace.createdBy) !== String(userId)) {
            return res.status(403).json({
                message: "Only the workspace admin can delete this workspace"
            })
        }

        // Deleting a workspace previously left every dashboard, dataset,
        // membership, invite, doc, and chat message it owned dangling in
        // Mongo (and datasets' files un-deleted in Cloudinary) — clean all
        // of it up together so a delete is actually a delete.
        const datasets = await Dataset.find({ workspaceId }).select('publicId');
        await Promise.all(
            datasets
                .filter((d) => d.publicId)
                .map((d) => cloudinary.uploader.destroy(d.publicId, { resource_type: 'raw' }).catch(() => {}))
        );

        const dashboards = await Dashboard.find({ workspaceId }).select('_id');

        await Promise.all([
            Chart.deleteMany({ dashboardId: { $in: dashboards.map((d) => d._id) } }),
            Dashboard.deleteMany({ workspaceId }),
            Dataset.deleteMany({ workspaceId }),
            WorkspaceMember.deleteMany({ workspaceId }),
            WorkspaceInvite.deleteMany({ workspaceId }),
            Doc.deleteMany({ workspaceId }),
            Message.deleteMany({ workspaceId }),
        ]);

        await Workspace.findByIdAndDelete(workspaceId);

        const io = req.app.get('io');
        if (io) {
            io.to(String(workspaceId)).emit('workspace:deleted', { workspaceId });
        }

        return res.status(200).json({
            message: "Workspace deleted successfully",
            workspace
        })

    }
    catch (error) {
        res.status(500).json({ message: "Error deleting workspace", error });
    }
}

export const getAllWorkspaces = async (req, res) => {
    const userId = req.userId;
    try {
        // Fetch workspaces where the user is either the creator or a member
        const workspaces = await Workspace.find({
            $or: [{ createdBy: userId }, { members: userId }]
        }).sort({ createdAt: -1 });
        
        return res.status(200).json({
            message: "Workspaces fetched successfully",
            workspaces
        });
    } catch (error) {
        res.status(500).json({ message: "Error fetching workspaces", error });
    }
}
