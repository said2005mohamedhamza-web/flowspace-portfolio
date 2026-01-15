
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
    createTask,
    getAllTasks,
    getTask,
    updateTask,
    deleteTask
} from '../controllers/task.controller';

const router = Router();

router.use(authenticate);

router.route('/')
    .get(getAllTasks)
    .post(createTask);

router.route('/:id')
    .get(getTask)
    .patch(updateTask)
    .delete(deleteTask);

export default router;
