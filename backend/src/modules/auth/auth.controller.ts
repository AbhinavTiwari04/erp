import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../../app';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';

export const login = async (req: Request, res: Response): Promise<void> => {
  try {
    const { email, phone, password } = req.body;

    if (!password || (!email && !phone)) {
      res.status(400).json({ error: 'Email/phone and password are required' });
      return;
    }

    const user = await prisma.user.findFirst({
      where: {
        OR: [
          { email: email },
          { phone: phone }
        ]
      },
      include: { role: true, tenant: true }
    });

    if (!user) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    if (user.twoFactorEnabled) {
      // Logic for OTP generation and sending goes here
      // Return a partial token that only allows access to verify-otp endpoint
      const partialToken = jwt.sign({ userId: user.id, isPartial: true }, JWT_SECRET, { expiresIn: '5m' });
      res.json({ message: 'OTP sent', partialToken, requiresOtp: true });
      return;
    }

    const token = jwt.sign(
      { userId: user.id, tenantId: user.tenantId, role: user.role.name },
      JWT_SECRET,
      { expiresIn: '1d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user.id,
        email: user.email,
        role: user.role.name,
        tenant: user.tenant.name
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Internal server error' });
  }
};
