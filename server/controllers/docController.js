import mongoose from 'mongoose';
import Doc from '../models/doc.js';
import User from '../models/user.js';
import { getWorkspaceRole, roleSatisfies } from '../utils/workspaceAccess.js';

// GET /api/docs/:workspaceId  (any approved member — viewer included, read-only)
export const getDoc = async (req, res) => {
    try {
        const { workspaceId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
            return res.status(400).json({ success: false, message: 'Invalid workspace id' });
        }

        const role = await getWorkspaceRole(workspaceId, req.userId);
        if (!role) {
            return res.status(403).json({ success: false, message: 'You do not have access to this workspace' });
        }

        let doc = await Doc.findOne({ workspaceId });
        if (!doc) {
            doc = await Doc.create({ workspaceId, content: '' });
        }

        return res.status(200).json({ success: true, doc, role });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// PUT /api/docs/:workspaceId  (editor/admin only)
// body: { content: string }
export const updateDoc = async (req, res) => {
    try {
        const { workspaceId } = req.params;
        const { content } = req.body;
        if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
            return res.status(400).json({ success: false, message: 'Invalid workspace id' });
        }
        if (typeof content !== 'string') {
            return res.status(400).json({ success: false, message: 'content must be a string' });
        }

        const role = await getWorkspaceRole(workspaceId, req.userId);
        if (!roleSatisfies(role, 'editor')) {
            return res.status(403).json({ success: false, message: 'Viewers cannot edit this document' });
        }

        const user = await User.findById(req.userId).select('name');

        const doc = await Doc.findOneAndUpdate(
            { workspaceId },
            { content, updatedBy: req.userId, updatedByName: user?.name || 'Someone' },
            { new: true, upsert: true }
        );

        const io = req.app.get('io');
        if (io) {
            io.to(String(workspaceId)).emit('doc:updated', {
                workspaceId: String(workspaceId),
                content: doc.content,
                updatedByName: doc.updatedByName,
                updatedAt: doc.updatedAt,
                updatedById: req.userId,
            });
        }

        return res.status(200).json({ success: true, doc });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
