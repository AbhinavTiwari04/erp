// @ts-nocheck
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Seeding database...');

  // 1. Create Default Tenant
  const tenant = await prisma.tenant.upsert({
    where: { code: 'DEMO-SCHOOL' },
    update: {},
    create: {
      name: 'Demo International School',
      code: 'DEMO-SCHOOL',
      address: '123 Education Lane, Knowledge City',
      isActive: true,
    },
  });
  console.log('✅ Tenant created:', tenant.name);

  // 2. Create Roles
  const adminRole = await prisma.role.upsert({
    where: { id: 'role-admin' },
    update: {},
    create: { id: 'role-admin', tenantId: tenant.id, name: 'Admin' },
  });
  const teacherRole = await prisma.role.upsert({
    where: { id: 'role-teacher' },
    update: {},
    create: { id: 'role-teacher', tenantId: tenant.id, name: 'Teacher' },
  });
  const parentRole = await prisma.role.upsert({
    where: { id: 'role-parent' },
    update: {},
    create: { id: 'role-parent', tenantId: tenant.id, name: 'Parent' },
  });
  const masterRole = await prisma.role.upsert({
    where: { id: 'role-master' },
    update: {},
    create: { id: 'role-master', tenantId: tenant.id, name: 'Master' },
  });
  const studentRole = await prisma.role.upsert({
    where: { id: 'role-student' },
    update: {},
    create: { id: 'role-student', tenantId: tenant.id, name: 'Student' },
  });
  console.log('✅ Roles created: Master, Admin, Teacher, Parent, Student');

  // 3. Create Admin User (password: admin123)
  const hashedPassword = await bcrypt.hash('admin123', 10);
  const adminUser = await prisma.user.upsert({
    where: { id: 'user-admin' },
    update: { passwordHash: hashedPassword },
    create: {
      id: 'user-admin',
      tenantId: tenant.id,
      roleId: adminRole.id,
      email: 'admin@school.com',
      phone: '9999999999',
      passwordHash: hashedPassword,
      isActive: true,
    },
  });
  console.log('✅ Admin user created: admin@school.com / admin123');

  // 3.b Create Master User (password: master123)
  const masterPwd = await bcrypt.hash('master123', 10);
  const masterUser = await prisma.user.upsert({
    where: { id: 'user-master' },
    update: { passwordHash: masterPwd },
    create: {
      id: 'user-master',
      tenantId: tenant.id,
      roleId: masterRole.id,
      email: 'master@school.com',
      phone: '8888888888',
      passwordHash: masterPwd,
      isActive: true,
    },
  });
  console.log('✅ Master user created: master@school.com / master123');

  // 4. Create Academic Session
  const session = await prisma.academicSession.upsert({
    where: { id: 'session-2025' },
    update: {},
    create: {
      id: 'session-2025',
      tenantId: tenant.id,
      name: '2025-2026',
      startDate: new Date('2025-04-01'),
      endDate: new Date('2026-03-31'),
      isCurrent: true,
    },
  });
  console.log('✅ Academic session created:', session.name);

  // 5. Create Classes & Sections
  const classData = [
    { name: 'Grade 1', sections: ['A', 'B'] },
    { name: 'Grade 2', sections: ['A', 'B'] },
    { name: 'Grade 3', sections: ['A'] },
    { name: 'Grade 4', sections: ['A', 'B'] },
    { name: 'Grade 5', sections: ['A', 'B', 'C'] },
    { name: 'Grade 6', sections: ['A', 'B'] },
    { name: 'Grade 7', sections: ['A', 'B'] },
    { name: 'Grade 8', sections: ['A', 'B'] },
    { name: 'Grade 9', sections: ['A', 'B', 'C'] },
    { name: 'Grade 10', sections: ['A', 'B', 'C'] },
  ];

  const classMap: Record<string, string> = {};
  const sectionMap: Record<string, string> = {};
  for (let i = 0; i < classData.length; i++) {
    const cls = await prisma.class.upsert({
      where: { id: `class-${i + 1}` },
      update: {},
      create: {
        id: `class-${i + 1}`,
        tenantId: tenant.id,
        name: classData[i].name,
        displayOrder: i + 1,
      },
    });
    classMap[classData[i].name] = cls.id;

    for (let j = 0; j < classData[i].sections.length; j++) {
      const sec = await prisma.section.upsert({
        where: { id: `section-${i + 1}-${j + 1}` },
        update: {},
        create: {
          id: `section-${i + 1}-${j + 1}`,
          classId: cls.id,
          name: classData[i].sections[j],
        },
      });
      sectionMap[`${classData[i].name}-${classData[i].sections[j]}`] = sec.id;
    }
  }
  console.log('✅ Classes & Sections created');

  // 6. Create Subjects for Grade 10
  const subjects = ['Mathematics', 'Science', 'English', 'Hindi', 'Social Studies', 'Computer Science'];
  for (let i = 0; i < subjects.length; i++) {
    await prisma.subject.upsert({
      where: { id: `subject-10-${i + 1}` },
      update: {},
      create: {
        id: `subject-10-${i + 1}`,
        tenantId: tenant.id,
        classId: classMap['Grade 10'],
        name: subjects[i],
      },
    });
  }
  console.log('✅ Subjects created for Grade 10');

  // 7. Create Sample Students
  const studentNames = [
    { first: 'Aarav', last: 'Sharma', gender: 'Male' },
    { first: 'Priya', last: 'Patel', gender: 'Female' },
    { first: 'Rohan', last: 'Gupta', gender: 'Male' },
    { first: 'Ananya', last: 'Singh', gender: 'Female' },
    { first: 'Vivaan', last: 'Kumar', gender: 'Male' },
    { first: 'Diya', last: 'Reddy', gender: 'Female' },
    { first: 'Arjun', last: 'Nair', gender: 'Male' },
    { first: 'Ishaan', last: 'Joshi', gender: 'Male' },
    { first: 'Kavya', last: 'Iyer', gender: 'Female' },
    { first: 'Reyansh', last: 'Verma', gender: 'Male' },
  ];

  for (let i = 0; i < studentNames.length; i++) {
    const s = studentNames[i];
    const studentPwd = await bcrypt.hash('student123', 10);
    const studentUser = await prisma.user.upsert({
      where: { id: `user-student-${i + 1}` },
      update: {},
      create: {
        id: `user-student-${i + 1}`,
        tenantId: tenant.id,
        roleId: studentRole.id,
        email: `${s.first.toLowerCase()}@student.school.com`,
        passwordHash: studentPwd,
        isActive: true,
      },
    });

    await prisma.student.upsert({
      where: { id: `student-${i + 1}` },
      update: {},
      create: {
        id: `student-${i + 1}`,
        userId: studentUser.id,
        tenantId: tenant.id,
        admissionNumber: `ADM-${2025000 + i + 1}`,
        firstName: s.first,
        lastName: s.last,
        gender: s.gender,
        dateOfBirth: new Date(2008 + (i % 4), i % 12, 10 + (i % 15)),
        sectionId: sectionMap['Grade 10-A'],
        rollNumber: String(i + 1),
        status: i === 9 ? 'BLOCKED' : 'ACTIVE',
      },
    });
  }
  console.log('✅ 10 sample students created');

  // 8. Create Sample Employee (Teacher)
  const teacherPwd = await bcrypt.hash('teacher123', 10);
  const teacherUser = await prisma.user.upsert({
    where: { id: 'user-teacher-1' },
    update: {},
    create: {
      id: 'user-teacher-1',
      tenantId: tenant.id,
      roleId: teacherRole.id,
      email: 'teacher@school.com',
      passwordHash: teacherPwd,
      isActive: true,
    },
  });

  await prisma.employee.upsert({
    where: { id: 'employee-1' },
    update: {},
    create: {
      id: 'employee-1',
      userId: teacherUser.id,
      tenantId: tenant.id,
      employeeId: 'EMP-001',
      firstName: 'Meera',
      lastName: 'Krishnan',
      department: 'Mathematics',
      designation: 'Senior Teacher',
    },
  });
  console.log('✅ Sample teacher created: teacher@school.com / teacher123');

  // 9. Create Fee Types & Structures
  const tuitionFee = await prisma.feeType.upsert({
    where: { id: 'fee-type-tuition' },
    update: {},
    create: {
      id: 'fee-type-tuition',
      tenantId: tenant.id,
      name: 'Tuition Fee',
      frequency: 'MONTHLY',
    },
  });

  await prisma.feeType.upsert({
    where: { id: 'fee-type-transport' },
    update: {},
    create: {
      id: 'fee-type-transport',
      tenantId: tenant.id,
      name: 'Transport Fee',
      frequency: 'MONTHLY',
    },
  });

  await prisma.feeType.upsert({
    where: { id: 'fee-type-admission' },
    update: {},
    create: {
      id: 'fee-type-admission',
      tenantId: tenant.id,
      name: 'Admission Fee',
      frequency: 'ONE_TIME',
    },
  });
  console.log('✅ Fee types created');

  // 10. Create Grade Rules
  const grades = [
    { name: 'A+', min: 90, max: 100, gpa: 4.0 },
    { name: 'A', min: 80, max: 89, gpa: 3.6 },
    { name: 'B+', min: 70, max: 79, gpa: 3.2 },
    { name: 'B', min: 60, max: 69, gpa: 2.8 },
    { name: 'C', min: 50, max: 59, gpa: 2.0 },
    { name: 'F', min: 0, max: 49, gpa: 0.0 },
  ];

  for (let i = 0; i < grades.length; i++) {
    await prisma.gradeRule.upsert({
      where: { id: `grade-rule-${i + 1}` },
      update: {},
      create: {
        id: `grade-rule-${i + 1}`,
        tenantId: tenant.id,
        gradeName: grades[i].name,
        minScore: grades[i].min,
        maxScore: grades[i].max,
        gradePoint: grades[i].gpa,
      },
    });
  }
  console.log('✅ Grade rules created');

  // 11. Create sample announcements
  await prisma.announcement.upsert({
    where: { id: 'announcement-1' },
    update: {},
    create: {
      id: 'announcement-1',
      tenantId: tenant.id,
      title: 'Annual Sports Day',
      content: 'Annual Sports Day will be held on November 15th. All students must participate in at least one event.',
      priority: 'HIGH',
    },
  });

  await prisma.announcement.upsert({
    where: { id: 'announcement-2' },
    update: {},
    create: {
      id: 'announcement-2',
      tenantId: tenant.id,
      title: 'Parent-Teacher Meeting',
      content: 'PTM for Grade 9 and Grade 10 is scheduled for October 28th from 10 AM to 1 PM.',
      priority: 'NORMAL',
    },
  });
  console.log('✅ Sample announcements created');

  // 12. Create Library Books
  const books = [
    { title: 'NCERT Mathematics Class 10', author: 'NCERT', category: 'Textbook', copies: 25 },
    { title: 'The Discovery of India', author: 'Jawaharlal Nehru', category: 'History', copies: 5 },
    { title: 'Wings of Fire', author: 'APJ Abdul Kalam', category: 'Biography', copies: 8 },
    { title: 'Physics Fundamentals', author: 'HC Verma', category: 'Science', copies: 15 },
  ];
  for (let i = 0; i < books.length; i++) {
    await prisma.libraryBook.upsert({
      where: { id: `book-${i + 1}` },
      update: {},
      create: {
        id: `book-${i + 1}`,
        tenantId: tenant.id,
        title: books[i].title,
        author: books[i].author,
        category: books[i].category,
        totalCopies: books[i].copies,
        available: books[i].copies,
      },
    });
  }
  console.log('✅ Library books created');

  // 13. Create Transport Routes
  await prisma.transportRoute.upsert({
    where: { id: 'route-1' },
    update: {},
    create: {
      id: 'route-1',
      tenantId: tenant.id,
      routeName: 'North Campus Express',
      startPoint: 'Main Campus',
      endPoint: 'North City Terminal',
      fare: 2500,
    },
  });
  await prisma.transportRoute.upsert({
    where: { id: 'route-2' },
    update: {},
    create: {
      id: 'route-2',
      tenantId: tenant.id,
      routeName: 'South Ring Route',
      startPoint: 'Main Campus',
      endPoint: 'South Market',
      fare: 2000,
    },
  });
  console.log('✅ Transport routes created');

  console.log('\n🎉 Seed completed successfully!');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
  console.log('  Master Login: master@school.com / master123');
  console.log('  Admin Login:  admin@school.com / admin123');
  console.log('  Teacher Login: teacher@school.com / teacher123');
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
}

main()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
