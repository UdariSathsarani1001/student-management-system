import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorizeRoles } from '../middleware/authorizeRoles';
import * as adminController from '../controllers/admin.controller';

const router = Router();

router.use(authenticate, authorizeRoles('ADMIN'));

/**
 * @openapi
 * /admin/dashboard:
 *   get:
 *     tags: [Admin]
 *     summary: Admin dashboard statistics
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Dashboard statistics
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success: { type: boolean }
 *                 data:
 *                   type: object
 *                   properties:
 *                     totalStudents:      { type: integer }
 *                     totalCourses:       { type: integer }
 *                     totalEnrollments:   { type: integer }
 *                     activeStudents:     { type: integer }
 *       401:
 *         description: Unauthorized
 *       403:
 *         description: Forbidden — Admin only
 */
router.get('/dashboard', adminController.dashboard);

export default router;
