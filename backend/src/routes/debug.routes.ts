import { Router } from 'express';
import { authenticate } from '../middleware/auth';
import { seedDemoData } from '../controllers/debug.controller';

const router = Router();

router.use(authenticate);
router.post('/seed', seedDemoData);

export default router;
