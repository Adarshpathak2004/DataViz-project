import express from 'express';
import authMiddleware from '../middlewares/authMIddleware.js';
import { getDoc, updateDoc } from '../controllers/docController.js';

const router = express.Router();

router.get('/:workspaceId', authMiddleware, getDoc);
router.put('/:workspaceId', authMiddleware, updateDoc);

export default router;
