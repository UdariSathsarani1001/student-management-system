import { z } from 'zod';

export const createCourseSchema = z.object({
  courseCode: z.string().min(1, 'Course code is required').toUpperCase(),
  courseName: z.string().min(1, 'Course name is required'),
  description: z.string().optional(),
  duration: z.string().optional(),
});

export const updateCourseSchema = z.object({
  courseCode: z.string().min(1).toUpperCase().optional(),
  courseName: z.string().min(1).optional(),
  description: z.string().optional(),
  duration: z.string().optional(),
});

export const courseQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().optional(),
});

export type CreateCourseDto = z.infer<typeof createCourseSchema>;
export type UpdateCourseDto = z.infer<typeof updateCourseSchema>;
export type CourseQuery = z.infer<typeof courseQuerySchema>;

export const idParamSchema = z.object({
  id: z.string().min(1),
});
