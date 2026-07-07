import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

export const getDashboardStats = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;

    const [
      totalStudents,
      activeStudents,
      totalEmployees,
      totalClasses,
      totalFeeCollected,
      pendingFees,
      recentAnnouncements,
      totalBooks,
      totalRoutes,
    ] = await Promise.all([
      prisma.student.count({ where: { tenantId } }),
      prisma.student.count({ where: { tenantId, status: 'ACTIVE' } }),
      prisma.employee.count({ where: { tenantId } }),
      prisma.class.count({ where: { tenantId } }),
      prisma.feeTransaction.aggregate({ where: { tenantId, status: 'SUCCESS' }, _sum: { amountPaid: true } }),
      prisma.feeTransaction.count({ where: { tenantId, status: 'PENDING' } }),
      prisma.announcement.findMany({ where: { tenantId }, orderBy: { createdAt: 'desc' }, take: 5 }),
      prisma.libraryBook.count({ where: { tenantId } }),
      prisma.transportRoute.count({ where: { tenantId } }),
    ]);

    const recentStudents = await prisma.student.findMany({
      where: { tenantId },
      orderBy: { createdAt: 'desc' },
      take: 5,
      select: {
        id: true,
        firstName: true,
        lastName: true,
        admissionNumber: true,
        status: true,
        createdAt: true,
        section: {
          select: {
            name: true,
            class: { select: { name: true } },
          },
        },
      },
    });

    res.json({
      stats: {
        totalStudents,
        activeStudents,
        totalEmployees,
        totalClasses,
        totalFeeCollected: totalFeeCollected._sum.amountPaid || 0,
        pendingFees,
        totalBooks,
        totalRoutes,
      },
      recentAnnouncements,
      recentStudents,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch dashboard stats' });
  }
};
