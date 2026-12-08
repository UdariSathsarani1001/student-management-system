import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorizeRoles } from '../middleware/authorizeRoles';
import { validateRequest } from '../middleware/validateRequest';
import * as courseController from '../controllers/course.controller';
import {
  createCourseSchema,
  updateCourseSchema,
  courseQuerySchema,
  idParamSchema,
} from '../validators/course.validator';

const router = Router();

router.use(authenticate, authorizeRoles('ADMIN'));

/**
 * @openapi
 * /courses:
 *   post:
 *     tags: [Courses]
 *     summary: Create a course (Admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [courseCode, courseName]
 *             properties:
 *               courseCode:  { type: string, example: CS101 }
 *               courseName:  { type: string }
 *               description: { type: string }
 *               duration:    { type: string }
 *     responses:
 *       201:
 *         description: Course created
 *       409:
 *         description: Course code already exists
 */
router.post('/', validateRequest(createCourseSchema), courseController.createCourse);

/**
 * @openapi
 * /courses:
 *   get:
 *     tags: [Courses]
 *     summary: List courses (Admin)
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
 *         name: search
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Paginated course list
 */
router.get('/', validateRequest(courseQuerySchema, 'query'), courseController.listCourses);

/**
 * @openapi
 * /courses/{id}:
 *   get:
 *     tags: [Courses]
 *     summary: Get one course (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Course record
 *       404:
 *         description: Not found
 */
router.get('/:id', validateRequest(idParamSchema, 'params'), courseController.getCourse);

/**
 * @openapi
 * /courses/{id}:
 *   patch:
 *     tags: [Courses]
 *     summary: Update a course (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     requestBody:
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               courseCode:  { type: string }
 *               courseName:  { type: string }
 *               description: { type: string }
 *               duration:    { type: string }
 *     responses:
 *       200:
 *         description: Updated course
 *       404:
 *         description: Not found
 */
router.patch(
  '/:id',
  validateRequest(idParamSchema, 'params'),
  validateRequest(updateCourseSchema),
  courseController.updateCourse,
);

/**
 * @openapi
 * /courses/{id}:
 *   delete:
 *     tags: [Courses]
 *     summary: Delete a course (Admin, no active enrollments)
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
 *       409:
 *         description: Course has active enrollments
 */
router.delete('/:id', validateRequest(idParamSchema, 'params'), courseController.deleteCourse);

export default router;
