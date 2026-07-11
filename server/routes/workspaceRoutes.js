import express from 'express'
import { createWorkspace, deleteWorkspace, getWorkspace, getAllWorkspaces } from '../controllers/workspaceController.js'
import authMiddleware from '../middlewares/authMIddleware.js'


const router=express.Router()

router.post('/create',authMiddleware,createWorkspace);
router.get('/get/:workspaceId',authMiddleware,getWorkspace);
router.get('/getall',authMiddleware,getAllWorkspaces);
router.delete('/delete/:workspaceId',authMiddleware,deleteWorkspace)

export default router