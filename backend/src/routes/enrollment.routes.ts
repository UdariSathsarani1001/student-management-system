import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorizeRoles } from '../middleware/authorizeRoles';
import { validateRequest } from '../middleware/validateRequest';
import * as enrollmentController from '../controllers/enrollment.controller';
import { createEnrollmentSchema, enrollmentQuerySchema, idParamSchema } from '../validators/enrollment.validator';

const router = Router();

router.use(authenticate, authorizeRoles('ADMIN'));

/**
 * @openapi
 * /enrollments:
 *   post:
 *     tags: [Enrollments]
 *     summary: Enroll a student in a course (Admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [studentId, courseId]
 *             properties:
 *               studentId: { type: string }
 *               courseId:  { type: string }
 *     responses:
 *       201:
 *         description: Enrollment created
 *       404:
 *         description: Student or course not found
 *       409:
 *         description: Already enrolled
 */
router.post('/', validateRequest(createEnrollmentSchema), enrollmentController.createEnrollment);

/**
 * @openapi
 * /enrollments:
 *   get:
 *     tags: [Enrollments]
 *     summary: List enrollments (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: page
 *         schema: { type: integer, default: 1 }
 *       - in: query
 *         name: limit
 *         schema: { type: integer, default: 10 }
 *       - in: query
 *         name: studentId
 *         schema: { type: string }
 *       - in: query
 *         name: courseId
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated enrollment list
 */
router.get('/', validateRequest(enrollmentQuerySchema, 'query'), enrollmentController.listEnrollments);

/**
 * @openapi
 * /enrollments/{id}:
 *   delete:
 *     tags: [Enrollments]
 *     summary: Remove an enrollment (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       204:
 *         description: Deleted
 *       404:
 *         description: Not found
 */
router.delete('/:id', validateRequest(idParamSchema, 'params'), enrollmentController.deleteEnrollment);

export default router;
