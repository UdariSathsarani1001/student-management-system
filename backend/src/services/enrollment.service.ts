import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import type { CreateEnrollmentDto, EnrollmentQuery } from '../validators/enrollment.validator';

const enrollmentInclude = {
  student: { include: { user: { select: { email: true } } } },
  course: true,
};

export async function createEnrollment(dto: CreateEnrollmentDto) {
  const student = await prisma.student.findUnique({ where: { id: dto.studentId } });
  if (!student) throw { status: 404, message: 'Student not found' };

  const course = await prisma.course.findUnique({ where: { id: dto.courseId } });
  if (!course) throw { status: 404, message: 'Course not found' };

  const existing = await prisma.enrollment.findUnique({
    where: { studentId_courseId: { studentId: dto.studentId, courseId: dto.courseId } },
  });
  if (existing) throw { status: 409, message: 'Student is already enrolled in this course' };

  return prisma.enrollment.create({ data: dto, include: enrollmentInclude });
}

export async function listEnrollments(query: EnrollmentQuery) {
  const { page, limit, studentId, courseId } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.EnrollmentWhereInput = {};
  if (studentId) where.studentId = studentId;
  if (courseId) where.courseId = courseId;

  const [data, total] = await Promise.all([
    prisma.enrollment.findMany({ where, skip, take: limit, include: enrollmentInclude, orderBy: { enrolledAt: 'desc' } }),
    prisma.enrollment.count({ where }),
  ]);

  return { data, total };
}

export async function deleteEnrollment(id: string) {
  const enrollment = await prisma.enrollment.findUnique({ where: { id } });
  if (!enrollment) return null;

  return prisma.enrollment.delete({ where: { id } });
}
