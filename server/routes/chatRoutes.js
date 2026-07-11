import express from 'express';
import authMiddleware from '../middlewares/authMIddleware.js';
import { getChatHistory } from '../controllers/chatController.js';

const router = express.Router();

router.get('/:workspaceId', authMiddleware, getChatHistory);

export default router;
