import { Router } from 'express';
import {
  createHomework, getHomeworks,
  createTutorial, getTutorials,
  scheduleOnlineClass, getOnlineClasses
} from './elearning.controller';
import { authenticate } from '../../core/middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

// Homework
router.post('/homework', createHomework);
router.get('/homework', getHomeworks);

// Tutorials
router.post('/tutorials', createTutorial);
router.get('/tutorials', getTutorials);

// Online Classes
router.post('/online-classes', scheduleOnlineClass);
router.get('/online-classes', getOnlineClasses);

export default router;
