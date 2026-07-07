import { Response } from 'express';
import { prisma } from '../../app';
import { AuthRequest } from '../../core/middlewares/auth.middleware';

// ── Classes & Sections ──

export const createClass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { name, displayOrder, sections } = req.body;

    const newClass = await prisma.class.create({
      data: {
        tenantId,
        name,
        displayOrder: displayOrder || 0,
        sections: {
          create: (sections || []).map((s: string) => ({ name: s }))
        }
      },
      include: { sections: true }
    });

    res.status(201).json(newClass);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to create class' });
  }
};

export const getClasses = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const classes = await prisma.class.findMany({
      where: { tenantId },
      include: {
        sections: {
          include: { students: { select: { id: true, firstName: true, lastName: true, rollNumber: true } } }
        },
        subjects: true
      },
      orderBy: { displayOrder: 'asc' }
    });
    res.json(classes);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch classes' });
  }
};

// ── Subjects ──

export const addSubjects = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { classId, subjects } = req.body;
    // subjects: [{ name: "Math", type: "MANDATORY" }, ...]

    const created = await prisma.subject.createMany({
      data: subjects.map((s: any) => ({
        tenantId,
        classId,
        name: s.name,
        type: s.type || 'MANDATORY'
      }))
    });

    res.status(201).json({ count: created.count });
  } catch (error) {
    res.status(500).json({ error: 'Failed to add subjects' });
  }
};

export const getSubjectsByClass = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const classId = req.params.classId as string;

    const subjects = await prisma.subject.findMany({
      where: { tenantId, classId }
    });
    res.json(subjects);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch subjects' });
  }
};

// ── Attendance ──

export const submitAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { date, records } = req.body;
    // records: [{ studentId: "...", status: "PRESENT", remarks: "" }, ...]

    const attendanceDate = new Date(date);

    // Upsert each record (create or update if already exists for that day)
    const results = await Promise.all(
      records.map((r: any) =>
        prisma.attendance.upsert({
          where: {
            studentId_date: { studentId: r.studentId, date: attendanceDate }
          },
          create: {
            tenantId,
            studentId: r.studentId,
            date: attendanceDate,
            status: r.status,
            remarks: r.remarks || null
          },
          update: {
            status: r.status,
            remarks: r.remarks || null
          }
        })
      )
    );

    res.json({ message: 'Attendance submitted', count: results.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to submit attendance' });
  }
};

export const getAttendance = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { sectionId, date, studentId } = req.query;

    const where: any = { tenantId };
    if (studentId) where.studentId = studentId;
    if (date) where.date = new Date(date as string);
    if (sectionId) {
      where.student = { sectionId };
    }

    const attendance = await prisma.attendance.findMany({
      where,
      include: { student: { select: { id: true, firstName: true, lastName: true, rollNumber: true } } },
      orderBy: { date: 'desc' }
    });

    res.json(attendance);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch attendance' });
  }
};

// ── Exams & Results ──

export const createExam = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const { name, startDate, endDate } = req.body;

    const exam = await prisma.exam.create({
      data: { tenantId, name, startDate: new Date(startDate), endDate: new Date(endDate) }
    });

    res.status(201).json(exam);
  } catch (error) {
    res.status(500).json({ error: 'Failed to create exam' });
  }
};

export const getExams = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const exams = await prisma.exam.findMany({ where: { tenantId }, orderBy: { startDate: 'desc' } });
    res.json(exams);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch exams' });
  }
};

export const submitMarks = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { examId, subjectId, results } = req.body;
    // results: [{ studentId, marksObtained, maxMarks, grade, remarks }, ...]

    const created = await Promise.all(
      results.map((r: any) =>
        prisma.examResult.upsert({
          where: {
            examId_studentId_subjectId: { examId, studentId: r.studentId, subjectId }
          },
          create: {
            examId,
            studentId: r.studentId,
            subjectId,
            marksObtained: r.marksObtained,
            maxMarks: r.maxMarks,
            grade: r.grade || null,
            remarks: r.remarks || null
          },
          update: {
            marksObtained: r.marksObtained,
            maxMarks: r.maxMarks,
            grade: r.grade || null,
            remarks: r.remarks || null
          }
        })
      )
    );

    res.json({ message: 'Marks submitted', count: created.length });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Failed to submit marks' });
  }
};

export const getReportCard = async (req: AuthRequest, res: Response): Promise<void> => {
  try {
    const { tenantId } = req.user!;
    const studentId = req.params.studentId as string;
    const examId = req.params.examId as string;

    const student = await prisma.student.findFirst({
      where: { id: studentId, tenantId },
      include: { section: { include: { class: true } } }
    });

    if (!student) {
      res.status(404).json({ error: 'Student not found' });
      return;
    }

    const results = await prisma.examResult.findMany({
      where: { examId, studentId },
      include: { subject: true, exam: true }
    });

    const totalMarks = results.reduce((sum, r) => sum + r.marksObtained, 0);
    const totalMaxMarks = results.reduce((sum, r) => sum + r.maxMarks, 0);
    const percentage = totalMaxMarks > 0 ? (totalMarks / totalMaxMarks) * 100 : 0;

    res.json({
      student: {
        name: `${student.firstName} ${student.lastName}`,
        admissionNumber: student.admissionNumber,
        class: student.section?.class?.name,
        section: student.section?.name,
        rollNumber: student.rollNumber
      },
      exam: results[0]?.exam?.name,
      results: results.map(r => ({
        subject: r.subject.name,
        marksObtained: r.marksObtained,
        maxMarks: r.maxMarks,
        grade: r.grade,
        remarks: r.remarks
      })),
      summary: {
        totalMarks,
        totalMaxMarks,
        percentage: Math.round(percentage * 100) / 100
      }
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to generate report card' });
  }
};
