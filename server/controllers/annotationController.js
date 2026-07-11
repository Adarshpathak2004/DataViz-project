import mongoose from 'mongoose';
import Annotation from '../models/annotation.js';
import Dashboard from '../models/dashboard.js';
import User from '../models/user.js';
import { getWorkspaceRole, roleSatisfies } from '../utils/workspaceAccess.js';

// POST /api/annotations  (editor/admin)
// body: { dashboardId, chartId, xPct, yPct, text }
export const createAnnotation = async (req, res) => {
    try {
        const { dashboardId, chartId, xPct, yPct, text } = req.body;

        if (!dashboardId || !mongoose.Types.ObjectId.isValid(dashboardId)) {
            return res.status(400).json({ success: false, message: 'Invalid dashboardId' });
        }
        if (!chartId || typeof text !== 'string' || !text.trim()) {
            return res.status(400).json({ success: false, message: 'chartId and text are required' });
        }
        if (typeof xPct !== 'number' || typeof yPct !== 'number') {
            return res.status(400).json({ success: false, message: 'xPct and yPct must be numbers' });
        }

        const dashboard = await Dashboard.findById(dashboardId).select('workspaceId charts');
        if (!dashboard) {
            return res.status(404).json({ success: false, message: 'Dashboard not found' });
        }
        if (!dashboard.charts.some((c) => c.id === chartId)) {
            return res.status(404).json({ success: false, message: 'Chart not found on this dashboard' });
        }

        const role = await getWorkspaceRole(dashboard.workspaceId, req.userId);
        if (!roleSatisfies(role, 'editor')) {
            return res.status(403).json({ success: false, message: 'You are not allowed to annotate charts in this workspace' });
        }

        const user = await User.findById(req.userId).select('name');

        const annotation = await Annotation.create({
            workspaceId: dashboard.workspaceId,
            dashboardId,
            chartId,
            xPct,
            yPct,
            text: text.trim(),
            createdBy: req.userId,
            createdByName: user?.name || 'Someone',
        });

        const io = req.app.get('io');
        if (io) {
            io.to(String(dashboardId)).emit('annotation:added', annotation);
        }

        return res.status(201).json({ success: true, annotation });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// GET /api/annotations?dashboardId=xxx  (viewer+)
export const listAnnotations = async (req, res) => {
    try {
        const { dashboardId } = req.query;
        if (!dashboardId || !mongoose.Types.ObjectId.isValid(dashboardId)) {
            return res.status(400).json({ success: false, message: 'Invalid dashboardId' });
        }

        const dashboard = await Dashboard.findById(dashboardId).select('workspaceId');
        if (!dashboard) {
            return res.status(404).json({ success: false, message: 'Dashboard not found' });
        }

        const role = await getWorkspaceRole(dashboard.workspaceId, req.userId);
        if (!role) {
            return res.status(403).json({ success: false, message: 'You do not have access to this workspace' });
        }

        const annotations = await Annotation.find({ dashboardId }).sort({ createdAt: 1 });
        return res.status(200).json({ success: true, annotations });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};

// DELETE /api/annotations/:id  (editor/admin)
export const deleteAnnotation = async (req, res) => {
    try {
        const { id } = req.params;
        const annotation = await Annotation.findById(id);
        if (!annotation) {
            return res.status(404).json({ success: false, message: 'Annotation not found' });
        }

        const role = await getWorkspaceRole(annotation.workspaceId, req.userId);
        if (!roleSatisfies(role, 'editor')) {
            return res.status(403).json({ success: false, message: 'You are not allowed to delete this annotation' });
        }

        await Annotation.findByIdAndDelete(id);

        const io = req.app.get('io');
        if (io) {
            io.to(String(annotation.dashboardId)).emit('annotation:deleted', {
                id,
                chartId: annotation.chartId,
            });
        }

        return res.status(200).json({ success: true, message: 'Annotation deleted' });
    } catch (error) {
        return res.status(500).json({ success: false, message: error.message });
    }
};
