import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

// ── Homework ──

export const createHomework = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId, userId: teacherId } = req.user!;
    const { classId, sectionId, subjectId, title, description, dueDate, documentUrl } = req.body;

    const employee = await prisma.employee.findUnique({ where: { userId: teacherId } });
    if (!employee) {
      res.status(404).json({ error: 'Employee profile not found for this user' });
      return;
    }

    const homework = await prisma.homework.create({
      data: {
        tenantId, classId, sectionId, subjectId, title, description, 
        dueDate: new Date(dueDate), documentUrl,
        teacherId: employee.id
      }
    });
    res.status(201).json(homework);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create homework' });
  }
};

export const getHomeworks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { classId, subjectId } = req.query;

    const homeworks = await prisma.homework.findMany({
      where: {
        tenantId,
        ...(classId ? { classId: String(classId) } : {}),
        ...(subjectId ? { subjectId: String(subjectId) } : {})
      },
      include: {
        subject: { select: { name: true } },
        class: { select: { name: true } }
      },
      orderBy: { createdAt: 'desc' }
    });
    res.json(homeworks);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch homeworks' });
  }
};

// ── Tutorials ──

export const createTutorial = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { classId, subjectId, title, description, videoUrl, documentUrl } = req.body;

    const tutorial = await prisma.tutorial.create({
      data: { tenantId, classId, subjectId, title, description, videoUrl, documentUrl }
    });
    res.status(201).json(tutorial);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create tutorial' });
  }
};

export const getTutorials = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { classId, subjectId } = req.query;

    const tutorials = await prisma.tutorial.findMany({
      where: {
        tenantId,
        ...(classId ? { classId: String(classId) } : {}),
        ...(subjectId ? { subjectId: String(subjectId) } : {})
      },
      include: { subject: { select: { name: true } } },
      orderBy: { createdAt: 'desc' }
    });
    res.json(tutorials);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch tutorials' });
  }
};

// ── Online Classes ──

export const scheduleOnlineClass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId, userId: teacherId } = req.user!;
    const { classId, sectionId, subjectId, title, startTime, endTime, meetId } = req.body;

    const employee = await prisma.employee.findUnique({ where: { userId: teacherId } });
    if (!employee) {
      res.status(404).json({ error: 'Employee profile not found for this user' });
      return;
    }

    const onlineClass = await prisma.onlineClass.create({
      data: {
        tenantId, classId, sectionId, subjectId, title, meetId,
        startTime: new Date(startTime),
        endTime: new Date(endTime),
        teacherId: employee.id
      }
    });
    res.status(201).json(onlineClass);
  } catch (error) {
    res.status(500).json({ error: 'Failed to schedule online class' });
  }
};

export const getOnlineClasses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { classId } = req.query;

    const classes = await prisma.onlineClass.findMany({
      where: {
        tenantId,
        ...(classId ? { classId: String(classId) } : {})
      },
      include: { subject: { select: { name: true } } },
      orderBy: { startTime: 'asc' }
    });
    res.json(classes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch online classes' });
  }
};
