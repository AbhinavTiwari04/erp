import { Router } from 'express';
import {
  createClass, getClasses,
  addSubjects, getSubjectsByClass,
  submitAttendance, getAttendance,
  createExam, getExams, submitMarks, getReportCard
} from './academics.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

// Classes & Sections
router.post('/classes', authorizeRoles('ADMIN'), createClass);
router.get('/classes', authorizeRoles('ADMIN', 'TEACHER'), getClasses);

// Subjects
router.post('/subjects', authorizeRoles('ADMIN'), addSubjects);
router.get('/classes/:classId/subjects', authorizeRoles('ADMIN', 'TEACHER'), getSubjectsByClass);

// Attendance
router.post('/attendance', authorizeRoles('ADMIN', 'TEACHER'), submitAttendance);
router.get('/attendance', authorizeRoles('ADMIN', 'TEACHER', 'PARENT'), getAttendance);

// Exams & Results
router.post('/exams', authorizeRoles('ADMIN', 'TEACHER'), createExam);
router.get('/exams', authorizeRoles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT'), getExams);
router.post('/marks', authorizeRoles('ADMIN', 'TEACHER'), submitMarks);
router.get('/report-card/:studentId/:examId', authorizeRoles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT'), getReportCard);

export default router;
