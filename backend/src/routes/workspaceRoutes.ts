import { Router } from 'express';
import { createWorkspace, inviteMember, listWorkspaces, updateWorkspace } from '../controllers/workspaceController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.get('/', listWorkspaces);
router.post('/', createWorkspace);
router.patch('/:workspaceId', updateWorkspace);
router.post('/:workspaceId/invite', inviteMember);
export default router;
