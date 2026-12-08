import { prisma } from '../config/prisma';

export async function generateStudentNumber(): Promise<string> {
  const count = await prisma.student.count();
  return `STU-${String(count + 1).padStart(4, '0')}`;
}
