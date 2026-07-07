import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import { prisma } from '../../app';

// Get all Admin users for the tenant
export const getAdmins = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tenantId } = (req as any).user;
    
    // Find the 'Admin' role ID for this tenant
    const adminRole = await prisma.role.findFirst({
      where: { tenantId, name: 'Admin' }
    });
    
    if (!adminRole) {
      res.status(404).json({ error: 'Admin role not found' });
      return;
    }

    const admins = await prisma.user.findMany({
      where: { tenantId, roleId: adminRole.id },
      include: {
        employeeProfile: true,
      }
    });

    res.json(admins);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to fetch admins' });
  }
};

// Create a new Admin
export const createAdmin = async (req: Request, res: Response): Promise<void> => {
  try {
    const { tenantId } = (req as any).user;
    const { email, password, firstName, lastName, phone } = req.body;

    if (!email || !password || !firstName || !lastName) {
      res.status(400).json({ error: 'Missing required fields' });
      return;
    }

    // Ensure the email/phone is unique
    const existing = await prisma.user.findFirst({
      where: {
        tenantId,
        OR: [ { email }, { phone: phone || undefined } ]
      }
    });

    if (existing) {
      res.status(400).json({ error: 'User with this email or phone already exists' });
      return;
    }

    const adminRole = await prisma.role.findFirst({
      where: { tenantId, name: 'Admin' }
    });

    if (!adminRole) {
      res.status(404).json({ error: 'Admin role not found' });
      return;
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const newAdmin = await prisma.user.create({
      data: {
        tenantId,
        roleId: adminRole.id,
        email,
        phone,
        passwordHash,
        employeeProfile: {
          create: {
            tenantId,
            employeeId: `ADM-${Date.now().toString().slice(-6)}`,
            firstName,
            lastName,
            department: 'Administration',
            designation: 'Admin',
          }
        }
      },
      include: {
        employeeProfile: true
      }
    });

    res.status(201).json(newAdmin);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create admin' });
  }
};
