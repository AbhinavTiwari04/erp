import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

export const createAccount = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { accountName, accountType, initialBalance } = req.body;

    const account = await prisma.generalAccount.create({
      data: {
        tenantId,
        accountName,
        accountType,
        currentBalance: initialBalance || 0
      }
    });

    res.status(201).json(account);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create account' });
  }
};

export const getBalances = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const accounts = await prisma.generalAccount.findMany({ where: { tenantId } });
    res.json(accounts);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch balances' });
  }
};

export const transferFunds = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { fromAccountId, toAccountId, amount, description } = req.body;

    const result = await prisma.$transaction(async (tx: any) => {
      // Debit from account
      await tx.accountTransaction.create({
        data: { accountId: fromAccountId, amount, type: 'DEBIT', description }
      });
      await tx.generalAccount.update({
        where: { id: fromAccountId },
        data: { currentBalance: { decrement: amount } }
      });

      // Credit to account
      await tx.accountTransaction.create({
        data: { accountId: toAccountId, amount, type: 'CREDIT', description }
      });
      await tx.generalAccount.update({
        where: { id: toAccountId },
        data: { currentBalance: { increment: amount } }
      });

      return { success: true, transferred: amount };
    });

    res.json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to transfer funds' });
  }
};
