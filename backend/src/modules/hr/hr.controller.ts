import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

// ── Employee Attendance ──

export const markAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { employeeId, date, status, geoTagLocation } = req.body;
    
    // UPSERT attendance (allows overriding)
    const attendance = await prisma.employeeAttendance.upsert({
      where: {
        employeeId_date: {
          employeeId,
          date: new Date(date)
        }
      },
      update: { status, geoTagLocation },
      create: { employeeId, date: new Date(date), status, geoTagLocation }
    });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark attendance' });
  }
};

export const getAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { employeeId, startDate, endDate } = req.query;
    const records = await prisma.employeeAttendance.findMany({
      where: {
        ...(employeeId ? { employeeId: String(employeeId) } : {}),
        date: {
          gte: startDate ? new Date(String(startDate)) : undefined,
          lte: endDate ? new Date(String(endDate)) : undefined
        }
      },
      include: { employee: { select: { firstName: true, lastName: true } } },
      orderBy: { date: 'desc' }
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch attendance' });
  }
};

// ── Leave Requests ──

export const applyLeave = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { employeeId, startDate, endDate, reason } = req.body;

    const leaveRequest = await prisma.leaveRequest.create({
      data: {
        employeeId,
        startDate: new Date(startDate),
        endDate: new Date(endDate),
        reason,
        status: 'PENDING'
      }
    });

    res.status(201).json(leaveRequest);
  } catch (error) {
    res.status(500).json({ error: 'Failed to apply leave' });
  }
};

export const approveLeave = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const id = req.params.id as string;
    const { status } = req.body; // APPROVED or REJECTED

    const updated = await prisma.leaveRequest.update({
      where: { id },
      data: { status }
    });

    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: 'Failed to update leave request' });
  }
};

export const getLeaveRequests = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const status = req.query.status as string | undefined;
    const requests = await prisma.leaveRequest.findMany({
      where: status ? { status } : undefined,
      include: { employee: { select: { firstName: true, lastName: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(requests);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch leave requests' });
  }
};

// ── Salary (Payroll) ──

export const generateSalary = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { employeeId, monthYear, basicPay, deductions } = req.body;
    
    // Business logic: deductions cannot exceed basicPay
    if (deductions > basicPay) {
      res.status(400).json({ error: 'Deductions cannot exceed basic pay.' });
      return;
    }

    const netPay = basicPay - deductions;

    const salaryRecord = await prisma.salaryRecord.upsert({
      where: {
        employeeId_monthYear: { employeeId, monthYear }
      },
      update: { basicPay, deductions, netPay },
      create: { employeeId, monthYear, basicPay, deductions, netPay }
    });

    res.json(salaryRecord);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate salary' });
  }
};

export const getSalaryRecords = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { monthYear, employeeId } = req.query;
    const records = await prisma.salaryRecord.findMany({
      where: {
        ...(monthYear ? { monthYear: String(monthYear) } : {}),
        ...(employeeId ? { employeeId: String(employeeId) } : {})
      },
      include: { employee: { select: { firstName: true, lastName: true, employeeId: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(records);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch salary records' });
  }
};
