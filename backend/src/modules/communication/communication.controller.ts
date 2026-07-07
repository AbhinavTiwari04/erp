import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

// ── Announcements ──

export const createAnnouncement = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { title, content, priority, expiresAt, targets } = req.body;
    // targets: [{ targetType: 'ALL' }, { targetType: 'CLASS', targetId: 'class-uuid' }]

    const announcement = await prisma.announcement.create({
      data: {
        tenantId,
        title,
        content,
        priority: priority || 'NORMAL',
        expiresAt: expiresAt ? new Date(expiresAt) : null,
        targets: {
          create: targets || [{ targetType: 'ALL' }]
        }
      },
      include: { targets: true }
    });

    res.status(201).json(announcement);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create announcement' });
  }
};

export const getAnnouncements = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    // Note: In a real app, this would filter based on the user's role and class
    // For now, returning all announcements for the tenant
    const announcements = await prisma.announcement.findMany({
      where: {
        tenantId,
        OR: [
          { expiresAt: null },
          { expiresAt: { gt: new Date() } }
        ]
      },
      include: { targets: true },
      orderBy: { createdAt: 'desc' }
    });
    res.json(announcements);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch announcements' });
  }
};

// ── Messaging ──

export const sendMessage = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId, userId: senderId } = req.user!;
    const { receiverId, subject, body } = req.body;

    const message = await prisma.message.create({
      data: { tenantId, senderId, receiverId, subject, body }
    });

    res.status(201).json(message);
  } catch (error) {
    res.status(500).json({ error: 'Failed to send message' });
  }
};

export const getInbox = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId, userId: receiverId } = req.user!;
    const messages = await prisma.message.findMany({
      where: { tenantId, receiverId },
      include: { sender: { select: { email: true, role: { select: { name: true } } } } },
      orderBy: { sentAt: 'desc' }
    });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch inbox' });
  }
};

export const getSentMessages = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId, userId: senderId } = req.user!;
    const messages = await prisma.message.findMany({
      where: { tenantId, senderId },
      include: { receiver: { select: { email: true, role: { select: { name: true } } } } },
      orderBy: { sentAt: 'desc' }
    });
    res.json(messages);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch sent messages' });
  }
};

export const markAsRead = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId, userId: receiverId } = req.user!;
    const messageId = req.params.id as string;

    const message = await prisma.message.updateMany({
      where: { id: messageId, tenantId, receiverId },
      data: { isRead: true }
    });

    res.json({ success: true, updated: message.count });
  } catch (error) {
    res.status(500).json({ error: 'Failed to mark as read' });
  }
};

// ── Events ──

export const createEvent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { title, description, startTime, endTime, eventType } = req.body;

    const event = await prisma.event.create({
      data: { tenantId, title, description, startTime: new Date(startTime), endTime: new Date(endTime), eventType }
    });

    res.status(201).json(event);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create event' });
  }
};

export const getEvents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const events = await prisma.event.findMany({
      where: { tenantId },
      orderBy: { startTime: 'asc' }
    });
    res.json(events);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch events' });
  }
};
