
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import {
    createWorkspace,
    getAllWorkspaces,
    getWorkspace,
    updateWorkspace,
    deleteWorkspace,
    addMember
} from '../controllers/workspace.controller';

const router = Router();

router.use(authenticate);

router.route('/')
    .get(getAllWorkspaces)
    .post(createWorkspace);

router.route('/:id')
    .get(getWorkspace)
    .patch(updateWorkspace)
    .delete(deleteWorkspace);

router.post('/:id/members', addMember);

export default router;
