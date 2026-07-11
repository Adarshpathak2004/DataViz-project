import mongoose, { Schema } from 'mongoose';

// Per-workspace role assignment. The workspace creator is always treated as
// "admin" implicitly (see utils/workspaceAccess.js) and doesn't need a row
// here; this collection is for invited/joined members only.
const workspaceMemberSchema = new Schema({
    workspaceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true,
        index: true,
    },
    userId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
        required: true,
    },
    role: {
        type: String,
        enum: ['viewer', 'editor'],
        default: 'viewer',
    },
    status: {
        type: String,
        enum: ['pending', 'approved', 'rejected'],
        default: 'pending',
    },
    invitedAt: {
        type: Date,
        default: Date.now,
    },
    respondedAt: {
        type: Date,
    },
});

workspaceMemberSchema.index({ workspaceId: 1, userId: 1 }, { unique: true });

const WorkspaceMember = mongoose.model('WorkspaceMember', workspaceMemberSchema);

export default WorkspaceMember;
