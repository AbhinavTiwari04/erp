import { Router } from 'express';
import multer from 'multer';
import { createStudent, getStudents, getStudent, bulkUploadStudents } from './students.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();
const upload = multer({ dest: 'uploads/' });

router.use(authenticate);

router.post('/', authorizeRoles('ADMIN'), createStudent);
router.get('/', authorizeRoles('ADMIN', 'TEACHER'), getStudents);
router.get('/:id', authorizeRoles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT'), getStudent);
router.post('/bulk-upload', authorizeRoles('ADMIN'), upload.single('file'), bulkUploadStudents);

export default router;
