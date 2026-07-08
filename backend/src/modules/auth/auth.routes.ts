import { Router } from 'express';
import { login } from './auth.controller';
import { registerSchool } from './school.controller';

const router = Router();

router.post('/login', login);
router.post('/register-school', registerSchool);
// router.post('/verify-otp', verifyOtp);

export default router;
