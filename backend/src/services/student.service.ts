import bcrypt from 'bcryptjs';
import { Prisma } from '@prisma/client';
import { prisma } from '../config/prisma';
import { generateStudentNumber } from '../utils/studentNumber';
import type { CreateStudentDto, UpdateStudentDto, StudentQuery } from '../validators/student.validator';

const studentInclude = {
  user: {
    select: { id: true, email: true, role: true, isActive: true, createdAt: true },
  },
};

export async function createStudent(dto: CreateStudentDto) {
  const existing = await prisma.user.findUnique({ where: { email: dto.email } });
  if (existing) throw { status: 409, message: 'Email already in use' };

  const passwordHash = await bcrypt.hash(dto.password, 12);
  const studentNumber = await generateStudentNumber();

  return prisma.$transaction(async (tx) => {
    const user = await tx.user.create({
      data: {
        email: dto.email,
        passwordHash,
        role: 'STUDENT',
        isActive: true,
      },
    });

    const student = await tx.student.create({
      data: {
        userId: user.id,
        studentNumber,
        fullName: dto.fullName,
        phone: dto.phone,
        dateOfBirth: dto.dateOfBirth ? new Date(dto.dateOfBirth) : undefined,
        address: dto.address,
      },
      include: studentInclude,
    });

    return student;
  });
}

export async function listStudents(query: StudentQuery) {
  const { page, limit, search, status } = query;
  const skip = (page - 1) * limit;

  const where: Prisma.StudentWhereInput = {};

  if (search) {
    where.OR = [
      { fullName: { contains: search, mode: 'insensitive' } },
      { studentNumber: { contains: search, mode: 'insensitive' } },
      { user: { email: { contains: search, mode: 'insensitive' } } },
    ];
  }

  if (status) {
    where.user = { isActive: status === 'active' };
  }

  const [data, total] = await Promise.all([
    prisma.student.findMany({ where, skip, take: limit, include: studentInclude, orderBy: { createdAt: 'desc' } }),
    prisma.student.count({ where }),
  ]);

  return { data, total };
}

export async function getStudent(id: string) {
  return prisma.student.findUnique({ where: { id }, include: studentInclude });
}

export async function updateStudent(id: string, dto: UpdateStudentDto) {
  const student = await prisma.student.findUnique({ where: { id }, include: studentInclude });
  if (!student) return null;

  const { email, isActive, ...profileFields } = dto;

  return prisma.$transaction(async (tx) => {
    if (email || isActive !== undefined) {
      if (email) {
        const conflict = await tx.user.findFirst({ where: { email, NOT: { id: student.userId } } });
        if (conflict) throw { status: 409, message: 'Email already in use' };
      }
      await tx.user.update({
        where: { id: student.userId },
        data: {
          ...(email ? { email } : {}),
          ...(isActive !== undefined ? { isActive } : {}),
        },
      });
    }

    return tx.student.update({
      where: { id },
      data: {
        ...profileFields,
        ...(profileFields.dateOfBirth ? { dateOfBirth: new Date(profileFields.dateOfBirth) } : {}),
      },
      include: studentInclude,
    });
  });
}

export async function deleteStudent(id: string) {
  const student = await prisma.student.findUnique({ where: { id } });
  if (!student) return null;

  // Cascade: enrollments deleted by DB, then student, then user
  return prisma.$transaction(async (tx) => {
    await tx.enrollment.deleteMany({ where: { studentId: id } });
    await tx.student.delete({ where: { id } });
    await tx.user.delete({ where: { id: student.userId } });
    return true;
  });
}
