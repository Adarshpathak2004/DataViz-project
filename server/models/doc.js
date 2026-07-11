import mongoose, { Schema } from 'mongoose';

// One collaborative document per workspace (Task 7 "Docs" feature).
// Access is governed entirely by workspace membership — see
// utils/workspaceAccess.js — there is no separate Docs permission list.
const docSchema = new Schema({
    workspaceId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Workspace',
        required: true,
        unique: true,
    },
    content: {
        type: String,
        default: '',
    },
    updatedBy: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User',
    },
    updatedByName: {
        type: String,
    },
}, {
    timestamps: true,
});

const Doc = mongoose.model('Doc', docSchema);

export default Doc;
