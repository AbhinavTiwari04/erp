import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

// ── Transport Routes ──

export const createTransportRoute = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { routeName, startPoint, endPoint, fare } = req.body;

    const route = await prisma.transportRoute.create({
      data: { tenantId, routeName, startPoint, endPoint, fare }
    });
    res.status(201).json(route);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create transport route' });
  }
};

export const getTransportRoutes = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;

    const routes = await prisma.transportRoute.findMany({
      where: { tenantId },
      include: { vehicles: true }
    });
    res.json(routes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch transport routes' });
  }
};

export const addVehicle = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { routeId, vehicleNumber, driverName, driverPhone, capacity } = req.body;

    const vehicle = await prisma.transportVehicle.create({
      data: { routeId, vehicleNumber, driverName, driverPhone, capacity }
    });
    res.status(201).json(vehicle);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add vehicle' });
  }
};

// ── Library ──

export const addLibraryBook = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { title, author, isbn, totalCopies, category } = req.body;

    const book = await prisma.libraryBook.create({
      data: { tenantId, title, author, isbn, totalCopies, available: totalCopies, category }
    });
    res.status(201).json(book);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add library book' });
  }
};

export const getLibraryBooks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;

    const books = await prisma.libraryBook.findMany({
      where: { tenantId }
    });
    res.json(books);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch library books' });
  }
};

export const issueBook = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { bookId, studentId, dueDate } = req.body;

    const book = await prisma.libraryBook.findUnique({ where: { id: bookId } });
    if (!book || book.available < 1) {
      res.status(400).json({ error: 'Book is not available for issue' });
      return;
    }

    const issue = await prisma.$transaction(async (tx) => {
      const newIssue = await tx.bookIssue.create({
        data: { bookId, studentId, dueDate: new Date(dueDate), status: 'ISSUED' }
      });
      await tx.libraryBook.update({
        where: { id: bookId },
        data: { available: { decrement: 1 } }
      });
      return newIssue;
    });

    res.status(201).json(issue);
  } catch (error) {
    res.status(500).json({ error: 'Failed to issue book' });
  }
};
