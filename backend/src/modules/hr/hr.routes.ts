import { Router } from 'express';
import {
  markAttendance, getAttendance,
  applyLeave, approveLeave, getLeaveRequests,
  generateSalary, getSalaryRecords
} from './hr.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

// Employee Attendance
router.post('/attendance', markAttendance);
router.get('/attendance', getAttendance);

// Leave Management
router.post('/leave', authorizeRoles('ADMIN', 'TEACHER', 'STAFF'), applyLeave);
router.put('/leave/:id/approve', authorizeRoles('ADMIN'), approveLeave);
router.get('/leave', authorizeRoles('ADMIN', 'TEACHER', 'STAFF'), getLeaveRequests);

// Payroll / Salary
router.post('/salary', authorizeRoles('ADMIN'), generateSalary);
router.get('/salary', authorizeRoles('ADMIN', 'TEACHER', 'STAFF'), getSalaryRecords);

export default router;
