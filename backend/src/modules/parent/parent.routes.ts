import { Router } from 'express';
import { getChildren, getChildAttendance, getChildFees, getChildExams, getParentNotices } from './parent.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

// All these routes are strictly for PARENT role
router.use(authorizeRoles('PARENT'));

router.get('/students', getChildren);
router.get('/students/:id/attendance', getChildAttendance);
router.get('/students/:id/fees', getChildFees);
router.get('/students/:id/exams', getChildExams);
router.get('/notices', getParentNotices);

export default router;
