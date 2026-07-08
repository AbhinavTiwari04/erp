import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';
import * as xlsx from 'xlsx';
import fs from 'fs';
import bcrypt from 'bcryptjs';

export const createStudent = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { admissionNumber, firstName, lastName, dateOfBirth, gender, customFields } = req.body;

    // Resolve Student role dynamically
    let role = await prisma.role.findFirst({
      where: { name: 'Student', tenantId }
    });
    if (!role) {
      role = await prisma.role.create({
        data: {
          tenantId,
          name: 'Student'
        }
      });
    }

    const finalAdmissionNumber = admissionNumber || `ADM-${Date.now()}`;
    const email = `${finalAdmissionNumber.toLowerCase()}@student.school.com`;

    // Ensure uniqueness
    const existingStudent = await prisma.student.findFirst({
      where: { tenantId, admissionNumber: finalAdmissionNumber }
    });
    if (existingStudent) {
      res.status(400).json({ error: 'Admission number already exists.' });
      return;
    }

    const hashedPassword = await bcrypt.hash('student123', 10);

    // Run creation inside transaction
    const student = await prisma.$transaction(async (tx) => {
      const user = await tx.user.create({
        data: {
          tenantId,
          email,
          passwordHash: hashedPassword,
          roleId: role.id,
          isActive: true
        }
      });

      return tx.student.create({
        data: {
          tenantId,
          userId: user.id,
          admissionNumber: finalAdmissionNumber,
          firstName,
          lastName,
          dateOfBirth: dateOfBirth ? new Date(dateOfBirth) : null,
          gender,
          customFields,
        }
      });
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

    // Resolve Student role dynamically
    let role = await prisma.role.findFirst({
      where: { name: 'Student', tenantId }
    });
    if (!role) {
      role = await prisma.role.create({
        data: {
          tenantId,
          name: 'Student'
        }
      });
    }

    const studentsToInsert: any[] = [];
    const defaultPasswordHash = await bcrypt.hash('student123', 10);

    for (const row of data as any[]) {
      const getVal = (keys: string[]) => {
        for (const k of keys) {
          if (row[k] !== undefined) return row[k];
          const foundKey = Object.keys(row).find(
            (rk) => rk.toLowerCase().replace(/[^a-z0-9]/g, '') === k.toLowerCase().replace(/[^a-z0-9]/g, '')
          );
          if (foundKey && row[foundKey] !== undefined) return row[foundKey];
        }
        return undefined;
      };

      const firstName = getVal(['firstName', 'first name', 'first_name', 'name']);
      const lastName = getVal(['lastName', 'last name', 'last_name']) || '';
      let admissionNumber = getVal(['admissionNumber', 'admission number', 'admission_number', 'admission no', 'admission_no']);
      const dobVal = getVal(['dateOfBirth', 'date of birth', 'date_of_birth', 'dob']);
      const gender = getVal(['gender']) || 'Male';
      const rollNumber = getVal(['rollNumber', 'roll number', 'roll_number', 'roll no', 'roll_no']);

      if (!firstName) {
        continue;
      }

      if (!admissionNumber) {
        admissionNumber = `ADM-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
      }

      let dateOfBirth: Date | null = null;
      if (dobVal) {
        if (typeof dobVal === 'number') {
          dateOfBirth = new Date((dobVal - 25569) * 86400 * 1000);
        } else {
          const parsed = new Date(dobVal);
          if (!isNaN(parsed.getTime())) {
            dateOfBirth = parsed;
          }
        }
      }

      studentsToInsert.push({
        firstName: String(firstName),
        lastName: String(lastName),
        admissionNumber: String(admissionNumber),
        dateOfBirth,
        gender: String(gender),
        rollNumber: rollNumber ? String(rollNumber) : null,
      });
    }

    let insertedCount = 0;
    await prisma.$transaction(async (tx) => {
      for (const s of studentsToInsert) {
        const existing = await tx.student.findFirst({
          where: { tenantId, admissionNumber: s.admissionNumber }
        });
        if (existing) {
          continue;
        }

        const email = `${s.admissionNumber.toLowerCase()}@student.school.com`;
        const existingUser = await tx.user.findFirst({
          where: { tenantId, email }
        });
        if (existingUser) {
          continue;
        }

        const user = await tx.user.create({
          data: {
            tenantId,
            roleId: role.id,
            email,
            passwordHash: defaultPasswordHash,
            isActive: true,
          }
        });

        await tx.student.create({
          data: {
            tenantId,
            userId: user.id,
            admissionNumber: s.admissionNumber,
            firstName: s.firstName,
            lastName: s.lastName,
            dateOfBirth: s.dateOfBirth,
            gender: s.gender,
            rollNumber: s.rollNumber,
            status: 'ACTIVE'
          }
        });

        insertedCount++;
      }
    });

    // Clean up file
    fs.unlinkSync(req.file.path);

    res.json({ message: 'Bulk upload processed successfully', count: insertedCount });
  } catch (error) {
    console.error(error);
    if (req.file) fs.unlinkSync(req.file.path);
    res.status(500).json({ error: 'Failed to process bulk upload' });
  }
};
