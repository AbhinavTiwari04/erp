import { Router } from 'express';
import { createAccount, getBalances, transferFunds } from './accounts.controller';
import { authenticate } from '../../core/middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post('/', createAccount);
router.get('/balances', getBalances);
router.post('/transfer', transferFunds);

export default router;
