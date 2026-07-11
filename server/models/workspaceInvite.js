import mongoose, { Schema } from 'mongoose';
import crypto from 'crypto';

const workspaceInviteSchema = new Schema({
    workspaceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true,
        index: true,
    },
    token: {
        type: String,
        required: true,
        unique: true,
        default: () => crypto.randomBytes(20).toString('hex'),
    },
    createdBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    createdAt: {
        type: Date,
        default: Date.now,
    },
});

const WorkspaceInvite = mongoose.model('WorkspaceInvite', workspaceInviteSchema);

export default WorkspaceInvite;
