import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import type { CreateCourseDto, UpdateCourseDto, CourseQuery } from '../validators/course.validator';

export async function createCourse(dto: CreateCourseDto) {
  const existing = await prisma.course.findUnique({ where: { courseCode: dto.courseCode } });
  if (existing) throw { status: 409, message: 'Course code already exists' };

  return prisma.course.create({ data: dto });
}

export async function listCourses(query: CourseQuery) {
  const { page, limit, search } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.CourseWhereInput = {};

  if (search) {
    where.OR = [
      { courseName:  { contains: search, mode: 'insensitive' } },
      { courseCode:  { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
    ];
  }

  const [data, total] = await Promise.all([
    prisma.course.findMany({ where, skip, take: limit, orderBy: { createdAt: 'desc' } }),
    prisma.course.count({ where }),
  ]);

  return { data, total };
}

export async function getCourse(id: string) {
  return prisma.course.findUnique({ where: { id } });
}

export async function updateCourse(id: string, dto: UpdateCourseDto) {
  const course = await prisma.course.findUnique({ where: { id } });
  if (!course) return null;

  if (dto.courseCode && dto.courseCode !== course.courseCode) {
    const conflict = await prisma.course.findUnique({ where: { courseCode: dto.courseCode } });
    if (conflict) throw { status: 409, message: 'Course code already exists' };
  }

  return prisma.course.update({ where: { id }, data: dto });
}

export async function deleteCourse(id: string) {
  const course = await prisma.course.findUnique({ where: { id } });
  if (!course) return null;

  const enrollmentCount = await prisma.enrollment.count({ where: { courseId: id } });
  if (enrollmentCount > 0) {
    throw { status: 409, message: 'Cannot delete a course that has active enrollments. Remove all enrollments first.' };
  }

  return prisma.course.delete({ where: { id } });
}
