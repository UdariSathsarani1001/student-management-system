import { prisma } from '../config/prisma';
import type { UpdateProfileDto } from '../validators/studentProfile.validator';

export async function getOwnProfile(userId: string) {
  return prisma.student.findUnique({
    where: { userId },
    include: { user: { select: { id: true, email: true, role: true, isActive: true, createdAt: true } } },
  });
}

export async function updateOwnProfile(userId: string, dto: UpdateProfileDto) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) return null;

  return prisma.student.update({
    where: { userId },
    data: {
      ...dto,
      ...(dto.dateOfBirth ? { dateOfBirth: new Date(dto.dateOfBirth) } : {}),
    },
    include: { user: { select: { id: true, email: true, role: true, isActive: true, createdAt: true } } },
  });
}

export async function getOwnCourses(userId: string) {
  const student = await prisma.student.findUnique({ where: { userId } });
  if (!student) return null;

  return prisma.enrollment.findMany({
    where: { studentId: student.id },
    include: { course: true },
    orderBy: { enrolledAt: 'desc' },
  });
}
