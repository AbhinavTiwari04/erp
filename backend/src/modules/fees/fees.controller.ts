import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

export const createFeeType = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { name, frequency, isRefundable } = req.body;

    const feeType = await prisma.feeType.create({
      data: { tenantId, name, frequency, isRefundable }
    });

    res.status(201).json(feeType);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create fee type' });
  }
};

export const getFeeTypes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const feeTypes = await prisma.feeType.findMany({ where: { tenantId } });
    res.json(feeTypes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch fee types' });
  }
};

export const createFeeStructure = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { name, totalAmount, feeTypeIds } = req.body; // feeTypeIds is an array of IDs

    const structure = await prisma.feeStructure.create({
      data: {
        tenantId,
        name,
        totalAmount,
        feeTypes: {
          connect: feeTypeIds.map((id: string) => ({ id }))
        }
      },
      include: { feeTypes: true }
    });

    res.status(201).json(structure);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create fee structure' });
  }
};

export const collectFee = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { studentId, amountPaid, discountApplied, paymentMode, referenceNo, accountId } = req.body;

    // Use a transaction to ensure atomicity
    const result = await prisma.$transaction(async (tx: any) => {
      // 1. Record the FeeTransaction
      const feeTx = await tx.feeTransaction.create({
        data: {
          tenantId,
          studentId,
          amountPaid,
          discountApplied,
          paymentMode,
          referenceNo,
          receiptUrl: `/receipts/mock-${Date.now()}.pdf` // Mock PDF generation
        }
      });

      // 2. Add money to the GeneralAccount (Cash or Bank)
      if (accountId) {
        await tx.accountTransaction.create({
          data: {
            accountId,
            amount: amountPaid,
            type: 'CREDIT',
            description: `Fee collection for student ${studentId}`
          }
        });
        
        await tx.generalAccount.update({
          where: { id: accountId },
          data: { currentBalance: { increment: amountPaid } }
        });
      }

      return feeTx;
    });

    res.status(201).json(result);
  } catch (error) {
    res.status(500).json({ error: 'Failed to process fee collection' });
  }
};
