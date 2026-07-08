import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'super-secret-jwt-key';

export interface AuthRequest extends Request {
  user?: {
    userId: string;
    tenantId: string;
    role: string;
  };
}

export const authenticate = (req: AuthRequest, res: Response, next: NextFunction): void => {
  const token = req.header('Authorization')?.replace('Bearer ', '');

  if (!token) {
    res.status(401).json({ error: 'Authentication required' });
    return;
  }

  try {
    const decoded = jwt.verify(token, JWT_SECRET) as any;
    
    if (decoded.isPartial) {
      res.status(403).json({ error: 'OTP verification required' });
      return;
    }

    req.user = {
      userId: decoded.userId,
      tenantId: decoded.tenantId,
      role: decoded.role
    };

    // If MASTER user wants to view a specific tenant's data, let them override via header
    const targetTenantId = req.headers['x-tenant-id'] || req.headers['X-Tenant-ID'];
    if (decoded.role.toUpperCase() === 'MASTER' && targetTenantId) {
      req.user.tenantId = targetTenantId as string;
    }

    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
};

export const authorizeRoles = (...allowedRoles: string[]) => {
  return (req: AuthRequest, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({ error: 'Authentication required' });
      return;
    }

    const normalizedUserRole = req.user.role.toUpperCase();
    
    // MASTER users are global super admins and bypass individual route checks
    if (normalizedUserRole === 'MASTER') {
      return next();
    }

    const normalizedAllowedRoles = allowedRoles.map(r => r.toUpperCase());

    if (!normalizedAllowedRoles.includes(normalizedUserRole)) {
      res.status(403).json({ error: 'Access denied: insufficient permissions' });
      return;
    }

    next();
  };
};
