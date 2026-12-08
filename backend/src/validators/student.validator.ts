import { z } from 'zod';

export const createStudentSchema = z.object({
  email: z.string().email(),
  password: z.string().min(8, 'Password must be at least 8 characters'),
  fullName: z.string().min(1, 'Full name is required'),
  phone: z.string().optional(),
  dateOfBirth: z.string().datetime({ offset: true }).optional().or(z.string().date().optional()),
  address: z.string().optional(),
});

export const updateStudentSchema = z.object({
  email: z.string().email().optional(),
  fullName: z.string().min(1).optional(),
  phone: z.string().optional(),
  dateOfBirth: z.string().datetime({ offset: true }).optional().or(z.string().date().optional()),
  address: z.string().optional(),
  isActive: z.boolean().optional(),
});

export const studentQuerySchema = z.object({
  page: z.coerce.number().int().positive().default(1),
  limit: z.coerce.number().int().positive().max(100).default(10),
  search: z.string().optional(),
  status: z.enum(['active', 'inactive']).optional(),
});

export const idParamSchema = z.object({
  id: z.string().min(1),
});

export type CreateStudentDto = z.infer<typeof createStudentSchema>;
export type UpdateStudentDto = z.infer<typeof updateStudentSchema>;
export type StudentQuery = z.infer<typeof studentQuerySchema>;
