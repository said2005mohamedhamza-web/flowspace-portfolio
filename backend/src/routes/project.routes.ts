
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
    createProject,
    getAllProjects,
    getProject,
    updateProject,
    deleteProject
} from '../controllers/project.controller';

const router = Router();

router.use(authenticate);

router.route('/')
    .get(getAllProjects)
    .post(createProject);

router.route('/:id')
    .get(getProject)
    .patch(updateProject)
    .delete(deleteProject);

export default router;
