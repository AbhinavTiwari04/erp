import { Router } from 'express';
import {
  createTransportRoute, getTransportRoutes, addVehicle,
  addLibraryBook, getLibraryBooks, issueBook
} from './infrastructure.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();
router.use(authenticate);

// Transport
router.post('/transport/routes', authorizeRoles('ADMIN'), createTransportRoute);
router.get('/transport/routes', authorizeRoles('ADMIN', 'TEACHER', 'PARENT'), getTransportRoutes);
router.post('/transport/vehicles', authorizeRoles('ADMIN'), addVehicle);

// Library
router.post('/library/books', authorizeRoles('ADMIN', 'LIBRARIAN'), addLibraryBook);
router.get('/library/books', authorizeRoles('ADMIN', 'TEACHER', 'LIBRARIAN', 'STUDENT'), getLibraryBooks);
router.post('/library/issues', authorizeRoles('ADMIN', 'LIBRARIAN'), issueBook);

export default router;
