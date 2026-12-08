import { Request, Response, NextFunction } from 'express';
import { ZodSchema, ZodError } from 'zod';
import { badRequest } from '../utils/response';

type Part = 'body' | 'params' | 'query';

export function validateRequest(schema: ZodSchema, part: Part = 'body') {
  return (req: Request, res: Response, next: NextFunction): void => {
    const result = schema.safeParse(req[part]);
    if (!result.success) {
      const errors = (result.error as ZodError).errors.map((e) => ({
        path: e.path.join('.'),
        message: e.message,
      }));
      badRequest(res, JSON.stringify(errors));
      return;
    }
    // Replace with parsed/coerced values
    (req as Record<string, unknown>)[part] = result.data;
    next();
  };
}
