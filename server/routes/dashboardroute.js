

import express from "express";
const router = express.Router();

import {createDashboard,getDashboard,getDashboardById,updateDashboard,deleteDashboard, getDashboardVersions, restoreDashboardVersion, shareDashboard, unshareDashboard, getSharedDashboard} from "../controllers/dashboardController.js";
import authMiddleware from "../middlewares/authMIddleware.js";


router.post('/create/:workspaceId', authMiddleware, createDashboard);
router.get('/getdashboard/workspace/:workspaceId', authMiddleware, getDashboard);
router.get('/getdashboard/single/:dashboardId', authMiddleware, getDashboardById);
router.put('/updatedashboard/:dashboardId', authMiddleware, updateDashboard);
router.delete('/deletedashboard/:dashboardId', authMiddleware, deleteDashboard);

router.get('/getdashboardversion/:dashboardId', authMiddleware, getDashboardVersions);
router.post('/restore/:dashboardId/:versionId', authMiddleware, restoreDashboardVersion);

// Public — no authMiddleware, deliberately (see getSharedDashboard).
router.get('/share/:token', getSharedDashboard);
router.post('/share/:dashboardId', authMiddleware, shareDashboard);
router.post('/unshare/:dashboardId', authMiddleware, unshareDashboard);

export default router;
