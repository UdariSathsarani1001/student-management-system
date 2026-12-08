import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authenticate';
import * as studentService from '../services/student.service';
import { created, paginated, ok, notFound, conflict, serverError, noContent } from '../utils/response';
import type { CreateStudentDto, UpdateStudentDto, StudentQuery } from '../validators/student.validator';

export async function createStudent(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const student = await studentService.createStudent(req.body as CreateStudentDto);
    created(res, student);
  } catch (e: unknown) {
    const err = e as { status?: number; message?: string };
    if (err.status === 409) { conflict(res, err.message!); return; }
    console.error(e);
    serverError(res);
  }
}

export async function listStudents(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const query = req.query as unknown as StudentQuery;
    const { data, total } = await studentService.listStudents(query);
    paginated(res, data, query.page, query.limit, total);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}

export async function getStudent(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const student = await studentService.getStudent(req.params.id as string);
    if (!student) { notFound(res, 'Student not found'); return; }
    ok(res, student);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}

export async function updateStudent(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const student = await studentService.updateStudent(req.params.id as string, req.body as UpdateStudentDto);
    if (!student) { notFound(res, 'Student not found'); return; }
    ok(res, student);
  } catch (e: unknown) {
    const err = e as { status?: number; message?: string };
    if (err.status === 409) { conflict(res, err.message!); return; }
    console.error(e);
    serverError(res);
  }
}

export async function deleteStudent(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const result = await studentService.deleteStudent(req.params.id as string);
    if (!result) { notFound(res, 'Student not found'); return; }
    noContent(res);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}
