import mongoose from 'mongoose';
import Message from '../models/Message.js';
import { getWorkspaceRole } from '../utils/workspaceAccess.js';

// GET /api/chat/:workspaceId  (any approved member — viewer included)
// The socket layer (chat.socket.js) delivers new messages live once
// connected, but a client that just opened the panel has no history without
// this — it never existed as a REST route before.
export const getChatHistory = async (req, res) => {
    try {
        const { workspaceId } = req.params;
        if (!mongoose.Types.ObjectId.isValid(workspaceId)) {
            return res.status(400).json({ success: false, message: 'Invalid workspace id' });
        }

        const role = await getWorkspaceRole(workspaceId, req.userId);
        if (!role) {
            return res.status(403).json({ success: false, message: 'You do not have access to this workspace' });
        }

        const messages = await Message.find({ workspaceId })
            .sort({ createdAt: -1 })
            .limit(50)
            .populate('sender', 'name email profilePicture');

        return res.status(200).json({ success: true, messages: messages.reverse() });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
