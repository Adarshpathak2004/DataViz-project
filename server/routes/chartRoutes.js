import express from 'express';
import { createChart, getChartById, getChartsByDashboardId, updateChartById, deleteChart } from '../controllers/chartcontroller.js';
import authMiddleware from '../middlewares/authMIddleware.js';

const router = express.Router();

router.post('/create/:dashboardId/:datasetId',authMiddleware,createChart);
router.get('/get/:chartId',authMiddleware,getChartById);
router.get('/getcharts/:dashboardId',authMiddleware,getChartsByDashboardId);
router.put('/update/:dashboardId/:chartId',authMiddleware,updateChartById);
router.delete('/delete/:dashboardId/:chartId',authMiddleware,deleteChart);

export default router;


