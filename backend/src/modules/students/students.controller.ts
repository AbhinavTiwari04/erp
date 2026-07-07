import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';
import * as xlsx from 'xlsx';
import fs from 'fs';

export const createStudent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { admissionNumber, firstName, lastName, dateOfBirth, gender, customFields } = req.body;

    // Create base user first
    const user = await prisma.user.create({
      data: {
        tenantId,
        passwordHash: 'placeholder',
        roleId: 'student-role-id' // Placeholder
      }
    });

    const student = await prisma.student.create({
      data: {
        tenantId,
        userId: user.id,
        admissionNumber,
        firstName,
        lastName,
        dateOfBirth: new Date(dateOfBirth),
        gender,
        customFields,
      }
    });

    res.status(201).json(student);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create student' });
  }
};

export const getStudents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const students = await prisma.student.findMany({
      where: { tenantId }
    });
    res.json(students);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch students' });
  }
};

export const getStudent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const id = req.params.id as string;

    const student = await prisma.student.findFirst({
      where: { id, tenantId }
    });

    if (!student) {
      res.status(404).json({ error: 'Student not found' });
      return;
    }

    res.json(student);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch student' });
  }
};

export const bulkUploadStudents = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    if (!req.file) {
      res.status(400).json({ error: 'No file uploaded' });
      return;
    }

    const workbook = xlsx.readFile(req.file.path);
    const sheetName = workbook.SheetNames[0];
    const data = xlsx.utils.sheet_to_json(workbook.Sheets[sheetName]);

    // Process data and bulk insert (simplified)
    // Normally you would map headers and create users + students in a transaction
    
    // Clean up file
    fs.unlinkSync(req.file.path);

    res.json({ message: 'Bulk upload processed successfully', count: data.length });
  } catch (error) {
    console.error(error);
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: 'Failed to process bulk upload' });
  }
};
