import { Response } from 'express';
import { AuthenticatedRequest } from '../middleware/authenticate';
import * as adminService from '../services/admin.service';
import { ok, serverError } from '../utils/response';

export async function dashboard(_req: AuthenticatedRequest, res: Response): Promise<void> {
  try {
    const stats = await adminService.getDashboardStats();
    ok(res, stats);
  } catch (e) {
    console.error(e);
    serverError(res);
  }
}
