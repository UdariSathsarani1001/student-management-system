import { z } from 'zod';

export const createEnrollmentSchema = z.object({
  studentId: z.string().min(1, 'studentId is required'),
  courseId: z.string().min(1, 'courseId is required'),
});

export const enrollmentQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  studentId: z.string().optional(),
  courseId: z.string().optional(),
});

export type CreateEnrollmentDto = z.infer<typeof createEnrollmentSchema>;
export type EnrollmentQuery = z.infer<typeof enrollmentQuerySchema>;

export const idParamSchema = z.object({
  id: z.string().min(1),
});
