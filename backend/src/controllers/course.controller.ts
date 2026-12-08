import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authenticate';
import * as courseService from '../services/course.service';
import { created, paginated, ok, notFound, conflict, serverError, noContent } from '../utils/response';
import type { CreateCourseDto, UpdateCourseDto, CourseQuery } from '../validators/course.validator';

export async function createCourse(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const course = await courseService.createCourse(req.body as CreateCourseDto);
    created(res, course);
  } catch (e: unknown) {
    const err = e as { status?: number; message?: string };
    if (err.status === 409) { conflict(res, err.message!); return; }
    console.error(e);
    serverError(res);
  }
}

export async function listCourses(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const query = req.query as unknown as CourseQuery;
    const { data, total } = await courseService.listCourses(query);
    paginated(res, data, query.page, query.limit, total);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}

export async function getCourse(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const course = await courseService.getCourse(req.params.id as string);
    if (!course) { notFound(res, 'Course not found'); return; }
    ok(res, course);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}

export async function updateCourse(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const course = await courseService.updateCourse(req.params.id as string, req.body as UpdateCourseDto);
    if (!course) { notFound(res, 'Course not found'); return; }
    ok(res, course);
  } catch (e: unknown) {
    const err = e as { status?: number; message?: string };
    if (err.status === 409) { conflict(res, err.message!); return; }
    console.error(e);
    serverError(res);
  }
}

export async function deleteCourse(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await courseService.deleteCourse(req.params.id as string);
    if (!result) { notFound(res, 'Course not found'); return; }
    noContent(res);
  } catch (e: unknown) {
    const err = e as { status?: number; message?: string };
    if (err.status === 409) { conflict(res, err.message!); return; }
    console.error(e);
    serverError(res);
  }
}
