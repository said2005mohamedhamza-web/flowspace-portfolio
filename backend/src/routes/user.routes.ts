
import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { getMe, updateMe } from '../controllers/user.controller';

const router = Router();

// All user routes require authentication
router.use(authenticate);

router.get('/me', getMe);
router.patch('/me', updateMe);

export default router;
