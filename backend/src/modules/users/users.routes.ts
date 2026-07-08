import { Router } from 'express';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';
import { getAdmins, createAdmin } from './users.controller';
import { getSchools, toggleSchoolStatus } from './superadmin.controller';

const router = Router();

router.use(authenticate);

// Only MASTER can manage admins & schools
router.get('/admins', authorizeRoles('MASTER'), getAdmins);
router.post('/admins', authorizeRoles('MASTER'), createAdmin);
router.get('/schools', authorizeRoles('MASTER'), getSchools);
router.put('/schools/:schoolId/status', authorizeRoles('MASTER'), toggleSchoolStatus);

export default router;
