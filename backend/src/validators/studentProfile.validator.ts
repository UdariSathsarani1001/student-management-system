import { z } from 'zod';

// Students can only update their own non-sensitive profile fields
export const updateProfileSchema = z.object({
  fullName: z.string().min(1).optional(),
  phone: z.string().optional(),
  dateOfBirth: z.string().datetime({ offset: true }).optional().or(z.string().date().optional()),
  address: z.string().optional(),
});

export type UpdateProfileDto = z.infer<typeof updateProfileSchema>;
