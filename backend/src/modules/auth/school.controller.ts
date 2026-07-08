import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../../app';

export const registerSchool = async (req: Request, res: Response): Promise<void> => {
  try {
    const { schoolName, schoolCode, adminEmail, adminPassword, adminPhone, adminFirstName, adminLastName } = req.body;

    if (!schoolName || !schoolCode || !adminEmail || !adminPassword || !adminFirstName || !adminLastName) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    const normalizedCode = schoolCode.trim().toUpperCase();

    // Check if tenant already exists with this code
    const existingTenant = await prisma.tenant.findUnique({
      where: { code: normalizedCode }
    });

    if (existingTenant) {
      res.status(400).json({ error: `A school with code "${normalizedCode}" already exists.` });
      return;
    }

    // Check if the user email already exists globally or in the prospective tenant
    // Since emails are unique per tenant, we check if this email exists anywhere to avoid confusion
    const existingUser = await prisma.user.findFirst({
      where: { email: adminEmail }
    });

    if (existingUser) {
      res.status(400).json({ error: 'User with this email already exists.' });
      return;
    }

    // Use a transaction to ensure all roles and the user are created together cleanly
    const result = await prisma.$transaction(async (tx) => {
      // 1. Create Tenant
      const tenant = await tx.tenant.create({
        data: {
          name: schoolName,
          code: normalizedCode,
          isActive: true
        }
      });

      // 2. Create Default Roles for this Tenant
      const adminRole = await tx.role.create({
        data: { tenantId: tenant.id, name: 'Admin' }
      });
      await tx.role.create({
        data: { tenantId: tenant.id, name: 'Teacher' }
      });
      await tx.role.create({
        data: { tenantId: tenant.id, name: 'Parent' }
      });
      await tx.role.create({
        data: { tenantId: tenant.id, name: 'Student' }
      });

      // 3. Create Admin User
      const passwordHash = await bcrypt.hash(adminPassword, 10);
      const user = await tx.user.create({
        data: {
          tenantId: tenant.id,
          roleId: adminRole.id,
          email: adminEmail,
          phone: adminPhone || null,
          passwordHash,
          isActive: true,
          employeeProfile: {
            create: {
              tenantId: tenant.id,
              employeeId: `ADM-${Date.now().toString().slice(-6)}`,
              firstName: adminFirstName,
              lastName: adminLastName,
              department: 'Administration',
              designation: 'Principal / Admin'
            }
          }
        },
        include: {
          employeeProfile: true
        }
      });

      return { tenant, user };
    });

    res.status(201).json({
      message: 'School registered successfully!',
      school: result.tenant,
      admin: {
        id: result.user.id,
        email: result.user.email,
        firstName: result.user.employeeProfile?.firstName,
        lastName: result.user.employeeProfile?.lastName
      }
    });

  } catch (error) {
    console.error('Error registering school:', error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
