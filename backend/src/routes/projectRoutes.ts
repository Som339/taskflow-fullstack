import { Router } from 'express';
import { addProjectMember, createProject, createTask, updateProject } from '../controllers/projectController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.post('/workspace/:workspaceId', createProject);
router.patch('/:projectId', updateProject);
router.post('/:projectId/members', addProjectMember);
router.post('/:projectId/tasks', createTask);
export default router;
