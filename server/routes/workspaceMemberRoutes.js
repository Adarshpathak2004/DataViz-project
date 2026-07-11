import express from 'express';
import authMiddleware from '../middlewares/authMIddleware.js';
import {
    createInvite,
    getInviteInfo,
    joinViaInvite,
    listMembers,
    listJoinRequests,
    respondToJoinRequest,
    getMyRole,
    leaveWorkspace,
    removeMember,
} from '../controllers/workspaceMemberController.js';

const router = express.Router();

// Public — lets the join page show the workspace name before/without auth.
router.get('/invite/:token', getInviteInfo);

// Read-only role lookup, kept consistent with the rest of the app's existing
// (unauthenticated-friendly) resource routes so the guest demo flow still works.
router.get('/:workspaceId/my-role/:userId', getMyRole);

// Everything below identifies the caller from their JWT, not a trusted client param,
// since these actions grant/check access rather than just fetching a resource by id.
router.post('/invite/:token/join', authMiddleware, joinViaInvite);
router.post('/:workspaceId/invite', authMiddleware, createInvite);
router.get('/:workspaceId/members', authMiddleware, listMembers);
router.get('/:workspaceId/join-requests', authMiddleware, listJoinRequests);
router.post('/:workspaceId/members/:userId/respond', authMiddleware, respondToJoinRequest);
router.post('/:workspaceId/leave', authMiddleware, leaveWorkspace);
router.delete('/:workspaceId/members/:userId', authMiddleware, removeMember);

export default router;
