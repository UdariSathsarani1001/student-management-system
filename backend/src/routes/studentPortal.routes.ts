import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorizeRoles } from '../middleware/authorizeRoles';
import { validateRequest } from '../middleware/validateRequest';
import * as portalController from '../controllers/studentPortal.controller';
import { updateProfileSchema } from '../validators/studentProfile.validator';

const router = Router();

router.use(authenticate, authorizeRoles('STUDENT'));

/**
 * @openapi
 * /student/profile:
 *   get:
 *     tags: [Student Portal]
 *     summary: Get own profile (Student)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Student profile
 *       404:
 *         description: Profile not found
 */
router.get('/profile', portalController.getProfile);

/**
 * @openapi
 * /student/profile:
 *   patch:
 *     tags: [Student Portal]
 *     summary: Update own profile (Student)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               fullName:    { type: string }
 *               phone:       { type: string }
 *               dateOfBirth: { type: string, format: date }
 *               address:     { type: string }
 *     responses:
 *       200:
 *         description: Updated profile
 *       404:
 *         description: Profile not found
 */
router.patch('/profile', validateRequest(updateProfileSchema), portalController.updateProfile);

/**
 * @openapi
 * /student/courses:
 *   get:
 *     tags: [Student Portal]
 *     summary: Get own enrolled courses (Student)
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: List of enrolled courses
 *       404:
 *         description: Profile not found
 */
router.get('/courses', portalController.getMyCourses);

export default router;
