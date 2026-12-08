import { Router } from 'express';
import { authenticate } from '../middleware/authenticate';
import { authorizeRoles } from '../middleware/authorizeRoles';
import { validateRequest } from '../middleware/validateRequest';
import * as studentController from '../controllers/student.controller';
import {
  createStudentSchema,
  updateStudentSchema,
  studentQuerySchema,
  idParamSchema,
} from '../validators/student.validator';

const router = Router();

router.use(authenticate, authorizeRoles('ADMIN'));

/**
 * @openapi
 * /students:
 *   post:
 *     tags: [Students]
 *     summary: Create a student account (Admin)
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password, fullName]
 *             properties:
 *               email:       { type: string, format: email }
 *               password:    { type: string, minLength: 8 }
 *               fullName:    { type: string }
 *               phone:       { type: string }
 *               dateOfBirth: { type: string, format: date }
 *               address:     { type: string }
 *     responses:
 *       201:
 *         description: Student created
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Student'
 *       409:
 *         description: Email already in use
 */
router.post('/', validateRequest(createStudentSchema), studentController.createStudent);

/**
 * @openapi
 * /students:
 *   get:
 *     tags: [Students]
 *     summary: List students with search, filters and pagination (Admin)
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
 *       - in: query
 *         name: status
 *         schema: { type: string, enum: [active, inactive] }
 *     responses:
 *       200:
 *         description: Paginated student list
 */
router.get('/', validateRequest(studentQuerySchema, 'query'), studentController.listStudents);

/**
 * @openapi
 * /students/{id}:
 *   get:
 *     tags: [Students]
 *     summary: Get one student (Admin)
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema: { type: string }
 *     responses:
 *       200:
 *         description: Student record
 *       404:
 *         description: Not found
 */
router.get('/:id', validateRequest(idParamSchema, 'params'), studentController.getStudent);

/**
 * @openapi
 * /students/{id}:
 *   patch:
 *     tags: [Students]
 *     summary: Update student profile (Admin)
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
 *               email:       { type: string, format: email }
 *               fullName:    { type: string }
 *               phone:       { type: string }
 *               dateOfBirth: { type: string, format: date }
 *               address:     { type: string }
 *               isActive:    { type: boolean }
 *     responses:
 *       200:
 *         description: Updated student
 *       404:
 *         description: Not found
 */
router.patch(
  '/:id',
  validateRequest(idParamSchema, 'params'),
  validateRequest(updateStudentSchema),
  studentController.updateStudent,
);

/**
 * @openapi
 * /students/{id}:
 *   delete:
 *     tags: [Students]
 *     summary: Delete student and their account (Admin)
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
router.delete('/:id', validateRequest(idParamSchema, 'params'), studentController.deleteStudent);

export default router;
