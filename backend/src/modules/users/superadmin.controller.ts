import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

export const getSchools = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    // 1. Get all Tenants
    const tenants = await prisma.tenant.findMany({
      orderBy: { createdAt: 'desc' }
    });

    // 2. Fetch statistics for each tenant
    const schoolsWithStats = await Promise.all(
      tenants.map(async (tenant) => {
        const [studentCount, employeeCount, classCount] = await Promise.all([
          prisma.student.count({ where: { tenantId: tenant.id } }),
          prisma.employee.count({ where: { tenantId: tenant.id } }),
          prisma.class.count({ where: { tenantId: tenant.id } })
        ]);

        // Get admin email
        const adminRole = await prisma.role.findFirst({
          where: { tenantId: tenant.id, name: 'Admin' }
        });

        let adminEmail = 'N/A';
        if (adminRole) {
          const adminUser = await prisma.user.findFirst({
            where: { tenantId: tenant.id, roleId: adminRole.id },
            select: { email: true }
          });
          if (adminUser && adminUser.email) {
            adminEmail = adminUser.email;
          }
        }

        return {
          id: tenant.id,
          name: tenant.name,
          code: tenant.code,
          isActive: tenant.isActive,
          createdAt: tenant.createdAt,
          adminEmail,
          stats: {
            students: studentCount,
            employees: employeeCount,
            classes: classCount
          }
        };
      })
    );

    res.json(schoolsWithStats);
  } catch (error) {
    console.error('Error fetching schools list:', error);
    res.status(500).json({ error: 'Failed to fetch schools list' });
  }
};

export const toggleSchoolStatus = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const schoolId = req.params.schoolId as string;
    const { isActive } = req.body;

    if (schoolId === 'DEMO-SCHOOL' || schoolId === req.user?.tenantId) {
      res.status(400).json({ error: 'Cannot deactivate default or current school.' });
      return;
    }

    const updated = await prisma.tenant.update({
      where: { id: schoolId },
      data: { isActive: !!isActive }
    });

    res.json({ message: 'School status updated successfully', school: updated });
  } catch (error) {
    console.error('Error toggling school status:', error);
    res.status(500).json({ error: 'Failed to update school status' });
  }
};
