import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authenticate';
import * as portalService from '../services/studentPortal.service';
import { ok, notFound, serverError } from '../utils/response';
import type { UpdateProfileDto } from '../validators/studentProfile.validator';

export async function getProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const profile = await portalService.getOwnProfile(req.user!.id);
    if (!profile) { notFound(res, 'Student profile not found'); return; }
    ok(res, profile);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}

export async function updateProfile(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const profile = await portalService.updateOwnProfile(req.user!.id, req.body as UpdateProfileDto);
    if (!profile) { notFound(res, 'Student profile not found'); return; }
    ok(res, profile);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}

export async function getMyCourses(req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const courses = await portalService.getOwnCourses(req.user!.id);
    if (!courses) { notFound(res, 'Student profile not found'); return; }
    ok(res, courses);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}
