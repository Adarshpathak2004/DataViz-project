import mongoose, { Schema } from 'mongoose';

// One pinned note on one chart. chartId is a plain string (the chart blob's
// client-generated uuid inside Dashboard.charts[]) rather than an ObjectId
// ref, since dashboard charts aren't documents in their own collection —
// see server/readme.md and controllers/dashboardController.js.
const annotationSchema = new Schema(
    {
        workspaceId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Workspace',
            required: true,
            index: true,
        },
        dashboardId: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Dashboard',
            required: true,
            index: true,
        },
        chartId: {
            type: String,
            required: true,
        },
        xPct: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        yPct: {
            type: Number,
            required: true,
            min: 0,
            max: 100,
        },
        text: {
            type: String,
            required: true,
        },
        createdBy: {
            type: mongoose.Schema.Types.ObjectId,
            ref: 'User',
        },
        createdByName: {
            type: String,
        },
    },
    { timestamps: true }
);

const Annotation = mongoose.model('Annotation', annotationSchema);

export default Annotation;
