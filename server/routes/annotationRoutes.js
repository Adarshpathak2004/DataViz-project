import express from 'express';
import authMiddleware from '../middlewares/authMIddleware.js';
import { createAnnotation, listAnnotations, deleteAnnotation } from '../controllers/annotationController.js';

const router = express.Router();

router.post('/', authMiddleware, createAnnotation);
router.get('/', authMiddleware, listAnnotations);
router.delete('/:id', authMiddleware, deleteAnnotation);

export default router;
