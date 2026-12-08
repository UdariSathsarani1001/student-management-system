import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authenticate';
import * as enrollmentService from '../services/enrollment.service';
import { created, paginated, notFound, conflict, serverError, noContent } from '../utils/response';
import type { CreateEnrollmentDto, EnrollmentQuery } from '../validators/enrollment.validator';

export async function createEnrollment(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const enrollment = await enrollmentService.createEnrollment(req.body as CreateEnrollmentDto);
    created(res, enrollment);
  } catch (e: unknown) {
    const err = e as { status?: number; message?: string };
    if (err.status === 404) { notFound(res, err.message!); return; }
    if (err.status === 409) { conflict(res, err.message!); return; }
    console.error(e);
    serverError(res);
  }
}

export async function listEnrollments(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const query = req.query as unknown as EnrollmentQuery;
    const { data, total } = await enrollmentService.listEnrollments(query);
    paginated(res, data, query.page, query.limit, total);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}

export async function deleteEnrollment(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await enrollmentService.deleteEnrollment(req.params.id as string);
    if (!result) { notFound(res, 'Enrollment not found'); return; }
    noContent(res);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}
