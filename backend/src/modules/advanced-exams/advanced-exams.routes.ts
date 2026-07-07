import { Router } from 'express';
import {
  generateHallTicket, getHallTickets,
  createGradeRule,
  generateReportCard,
  issueTransferCertificate
} from './advanced-exams.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

// Hall Tickets
router.post('/hall-tickets', authorizeRoles('ADMIN'), generateHallTicket);
router.get('/hall-tickets', authorizeRoles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT'), getHallTickets);

// Grade Rules
router.post('/grade-rules', authorizeRoles('ADMIN'), createGradeRule);

// Report Cards
router.post('/report-cards', authorizeRoles('ADMIN', 'TEACHER'), generateReportCard);

// Transfer Certificates
router.post('/transfer-certificates', authorizeRoles('ADMIN'), issueTransferCertificate);

export default router;
