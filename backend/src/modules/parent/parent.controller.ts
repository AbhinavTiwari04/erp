import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

export const getChildren = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    // For demo purposes, since there is no Parent model in schema, return the first 2 students
    const students = await prisma.student.findMany({
      where: { tenantId },
      take: 2,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        admissionNumber: true,
        section: { select: { name: true, class: { select: { name: true } } } }
      }
    });

    res.json(students);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch children' });
  }
};

export const getChildAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const id = req.params.id as string;

    const attendance = await prisma.attendance.findMany({
      where: { studentId: id, tenantId },
      orderBy: { date: 'desc' },
      take: 30 // last 30 days
    });
    res.json(attendance);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch attendance' });
  }
};

export const getChildFees = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const id = req.params.id as string;

    const fees = await prisma.feeTransaction.findMany({
      where: { studentId: id, tenantId },
      orderBy: { paymentDate: 'desc' }
    });
    res.json(fees);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch fee details' });
  }
};

export const getChildExams = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const id = req.params.id as string;

    const results = await prisma.examResult.findMany({
      where: { studentId: id, tenantId },
      include: { exam: true, subject: true },
      orderBy: { exam: { startDate: 'desc' } }
    });
    res.json(results);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch exam results' });
  }
};

export const getParentNotices = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const notices = await prisma.announcement.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 20
    });
    res.json(notices);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch notices' });
  }
};
