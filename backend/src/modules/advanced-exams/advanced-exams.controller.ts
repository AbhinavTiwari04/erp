import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

// ── Hall Tickets ──

export const generateHallTicket = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { examId, studentId } = req.body;

    const hallTicket = await prisma.hallTicket.upsert({
      where: {
        examId_studentId: { examId, studentId }
      },
      update: { status: 'ISSUED', issueDate: new Date() },
      create: { tenantId, examId, studentId, status: 'ISSUED' }
    });
    res.status(201).json(hallTicket);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate hall ticket' });
  }
};

export const getHallTickets = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { examId } = req.query;

    const tickets = await prisma.hallTicket.findMany({
      where: {
        tenantId,
        ...(examId ? { examId: String(examId) } : {})
      },
      include: {
        exam: { select: { name: true, startDate: true } },
        student: { select: { firstName: true, lastName: true, admissionNumber: true } }
      }
    });
    res.json(tickets);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch hall tickets' });
  }
};

// ── Grade Rules ──

export const createGradeRule = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { gradeName, minScore, maxScore, gradePoint } = req.body;

    const rule = await prisma.gradeRule.create({
      data: { tenantId, gradeName, minScore, maxScore, gradePoint }
    });
    res.status(201).json(rule);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create grade rule' });
  }
};

// ── Report Card 3.1 ──

export const generateReportCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { examId, studentId, remarks } = req.body;

    // Calculate total marks and percentage from ExamResult
    const results = await prisma.examResult.findMany({
      where: { examId, studentId }
    });

    if (results.length === 0) {
      res.status(400).json({ error: 'No exam results found for this student in this exam' });
      return;
    }

    let totalObtained = 0;
    let totalMax = 0;
    results.forEach(r => {
      totalObtained += r.marksObtained;
      totalMax += r.maxMarks;
    });

    const percentage = (totalObtained / totalMax) * 100;

    // Find grade based on rules
    const rules = await prisma.gradeRule.findMany({ where: { tenantId } });
    let finalGrade = null;
    for (const rule of rules) {
      if (percentage >= rule.minScore && percentage <= rule.maxScore) {
        finalGrade = rule.gradeName;
        break;
      }
    }

    const reportCard = await prisma.reportCard.upsert({
      where: { examId_studentId: { examId, studentId } },
      update: { totalMarks: totalObtained, percentage, finalGrade, remarks },
      create: { tenantId, examId, studentId, totalMarks: totalObtained, percentage, finalGrade, remarks }
    });

    res.status(201).json(reportCard);
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate report card' });
  }
};

// ── Transfer Certificates ──

export const issueTransferCertificate = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { studentId, reason } = req.body;

    const tc = await prisma.transferCertificate.upsert({
      where: { studentId },
      update: { reason, status: 'ISSUED', issueDate: new Date() },
      create: { tenantId, studentId, reason, status: 'ISSUED' }
    });
    res.status(201).json(tc);
  } catch (error) {
    res.status(500).json({ error: 'Failed to issue TC' });
  }
};
