import { Response, NextFunction } from 'express';
import { AuthenticatedRequest } from './authenticate';
import { forbidden } from '../utils/response';

export function authorizeRoles(...roles: string[]) {
  return (req: AuthenticatedRequest, res: Response, next: NextFunction): void => {
    if (!req.user || !roles.includes(req.user.role)) {
      forbidden(res, 'You do not have permission to access this resource');
      return;
    }
    next();
  };
}
