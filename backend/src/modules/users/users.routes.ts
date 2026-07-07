import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';
import { getAdmins, createAdmin } from './users.controller';

const router = Router();

router.use(authenticate);

// Only MASTER can manage admins
router.get('/admins', authorizeRoles('MASTER'), getAdmins);
router.post('/admins', authorizeRoles('MASTER'), createAdmin);

export default router;
