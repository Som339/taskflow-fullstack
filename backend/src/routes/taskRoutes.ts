import { Router } from 'express';
import { addComment, deleteTasks, updateTask } from '../controllers/taskController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();
router.use(requireAuth);
router.patch('/:taskId', updateTask);
router.post('/:taskId/comments', addComment);
router.delete('/', deleteTasks);
export default router;
