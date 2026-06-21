import { Router } from 'express';
import * as taskController from '../controllers/taskController';

const router = Router();

router.get('/stats', taskController.getStats);
router.get('/', taskController.getTasks);
router.post('/', taskController.createTask);
router.put('/:id', taskController.updateTask);
router.patch('/:id/toggle', taskController.toggleTask);
router.delete('/:id', taskController.deleteTask);

export default router;
