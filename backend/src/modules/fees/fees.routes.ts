import { Router } from 'express';
import { createFeeType, getFeeTypes, createFeeStructure, collectFee } from './fees.controller';
import { authenticate, authorizeRoles } from '../../core/middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/types', authorizeRoles('ADMIN'), createFeeType);
router.get('/types', authorizeRoles('ADMIN', 'TEACHER'), getFeeTypes);
router.post('/structures', authorizeRoles('ADMIN'), createFeeStructure);
router.post('/collect', collectFee);

export default router;
