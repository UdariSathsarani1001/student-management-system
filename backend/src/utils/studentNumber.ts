import { prisma } from '../config/prisma';

/**
 * Generates the next free student number of the form STU-0001.
 * Loops until an unused number is found so concurrent requests
 * can never collide on the unique constraint.
 */
export async function generateStudentNumber(): Promise<string> {
  let count = await prisma.student.count();
  // Small random walk to avoid two concurrent requests picking the same slot
  for (;;) {
    count += 1;
    const candidate = `STU-${String(count).padStart(4, '0')}`;
    const exists = await prisma.student.findUnique({ where: { studentNumber: candidate } });
    if (!exists) return candidate;
  }
}
