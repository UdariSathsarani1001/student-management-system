import { prisma } from '../config/prisma';

export async function getDashboardStats() {
  const [totalStudents, totalCourses, totalEnrollments, activeStudents] = await Promise.all([
    prisma.student.count(),
    prisma.course.count(),
    prisma.enrollment.count(),
    prisma.user.count({ where: { role: 'STUDENT', isActive: true } }),
  ]);

  const recentStudents = await prisma.student.findMany({
    take: 5,
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { email: true, isActive: true } } },
  });

  const recentEnrollments = await prisma.enrollment.findMany({
    take: 5,
    orderBy: { enrolledAt: 'desc' },
    include: {
      student: { select: { fullName: true, studentNumber: true } },
      course: { select: { courseName: true, courseCode: true } },
    },
  });

  return {
    totalStudents,
    totalCourses,
    totalEnrollments,
    activeStudents,
    recentStudents,
    recentEnrollments,
  };
}
