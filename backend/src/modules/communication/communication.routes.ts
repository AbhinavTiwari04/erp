import { Router } from 'express';
import {
  createAnnouncement, getAnnouncements,
  sendMessage, getInbox, getSentMessages, markAsRead,
  createEvent, getEvents
} from './communication.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

// Announcements
router.post('/announcements', authorizeRoles('ADMIN', 'TEACHER'), createAnnouncement);
router.get('/announcements', authorizeRoles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT'), getAnnouncements);

// Messaging (Everyone can message, but keeping it secure)
router.post('/messages', authorizeRoles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT'), sendMessage);
router.get('/messages/inbox', authorizeRoles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT'), getInbox);
router.get('/messages/sent', authorizeRoles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT'), getSentMessages);
router.patch('/messages/:id/read', authorizeRoles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT'), markAsRead);

// Events
router.post('/events', authorizeRoles('ADMIN'), createEvent);
router.get('/events', authorizeRoles('ADMIN', 'TEACHER', 'PARENT', 'STUDENT'), getEvents);

export default router;
