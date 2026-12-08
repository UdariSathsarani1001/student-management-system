import { PrismaClient, Role } from '@prisma/client';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function main() {
  const adminEmail = process.env.SEED_ADMIN_EMAIL ?? 'admin@example.com';
  const adminPassword = process.env.SEED_ADMIN_PASSWORD ?? 'Admin@12345';

  // ── Admin user ──────────────────────────────────────────────────────────
  const existingAdmin = await prisma.user.findUnique({ where: { email: adminEmail } });
  if (!existingAdmin) {
    const hash = await bcrypt.hash(adminPassword, 12);
    await prisma.user.create({
      data: {
        email: adminEmail,
        passwordHash: hash,
        role: Role.ADMIN,
        isActive: true,
      },
    });
    console.log(`✅  Admin created: ${adminEmail}`);
  } else {
    console.log(`ℹ️   Admin already exists: ${adminEmail}`);
  }

  // ── Sample courses ───────────────────────────────────────────────────────
  const courses = [
    { courseCode: 'CS101', courseName: 'Introduction to Computer Science', description: 'Fundamentals of programming and computational thinking.', duration: '12 weeks' },
    { courseCode: 'DB201', courseName: 'Database Systems', description: 'Relational databases, SQL and data modeling.', duration: '10 weeks' },
    { courseCode: 'WD301', courseName: 'Web Development', description: 'Full-stack web development with modern frameworks.', duration: '14 weeks' },
  ];

  for (const c of courses) {
    await prisma.course.upsert({
      where: { courseCode: c.courseCode },
      update: {},
      create: c,
    });
  }
  console.log(`✅  ${courses.length} courses seeded.`);

  // ── Sample student accounts ──────────────────────────────────────────────
  const studentPassword = 'Student@12345';
  const students = [
    { email: 'alice@example.com', fullName: 'Alice Johnson', studentNumber: 'STU-0001', phone: '+1-555-0101' },
    { email: 'bob@example.com',   fullName: 'Bob Smith',     studentNumber: 'STU-0002', phone: '+1-555-0102' },
    { email: 'carol@example.com', fullName: 'Carol Williams', studentNumber: 'STU-0003', phone: '+1-555-0103' },
  ];

  for (const s of students) {
    const existing = await prisma.user.findUnique({ where: { email: s.email } });
    if (!existing) {
      const hash = await bcrypt.hash(studentPassword, 12);
      const user = await prisma.user.create({
        data: {
          email: s.email,
          passwordHash: hash,
          role: Role.STUDENT,
          isActive: true,
        },
      });
      await prisma.student.create({
        data: {
          userId: user.id,
          studentNumber: s.studentNumber,
          fullName: s.fullName,
          phone: s.phone,
        },
      });
      console.log(`✅  Student created: ${s.email}`);
    } else {
      console.log(`ℹ️   Student already exists: ${s.email}`);
    }
  }

  // ── Sample enrollments ───────────────────────────────────────────────────
  const alice = await prisma.student.findFirst({ where: { user: { email: 'alice@example.com' } } });
  const cs101 = await prisma.course.findUnique({ where: { courseCode: 'CS101' } });
  const db201 = await prisma.course.findUnique({ where: { courseCode: 'DB201' } });

  if (alice && cs101) {
    await prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId: alice.id, courseId: cs101.id } },
      update: {},
      create: { studentId: alice.id, courseId: cs101.id },
    });
  }
  if (alice && db201) {
    await prisma.enrollment.upsert({
      where: { studentId_courseId: { studentId: alice.id, courseId: db201.id } },
      update: {},
      create: { studentId: alice.id, courseId: db201.id },
    });
  }

  console.log('✅  Sample enrollments seeded.');
  console.log('\n📋  Test credentials:');
  console.log(`   Admin   → ${adminEmail} / ${adminPassword}`);
  console.log(`   Student → alice@example.com / ${studentPassword}`);
}

main()
  .catch((e) => {
    console.error('Seed failed:', e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
