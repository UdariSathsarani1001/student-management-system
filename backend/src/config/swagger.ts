import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Student Management System API',
      version: '1.0.0',
      description:
        'REST API for the YMBA FutureGen Student Management System assessment.\n\n' +
        '## Authentication\n' +
        'Most endpoints require a Bearer access token in the `Authorization` header.\n' +
        'Obtain a token from `POST /auth/login`. Tokens expire in 15 minutes.\n' +
        'Use `POST /auth/refresh` (with the `refreshToken` HttpOnly cookie) to rotate.\n\n' +
        '## Roles\n' +
        '- **ADMIN** — full management access\n' +
        '- **STUDENT** — own profile and enrolled courses only',
      contact: { name: 'YMBA FutureGen Assessment' },
    },
    servers: [
      { url: 'https://student-management-backend-bice.vercel.app/api', description: 'Production (Vercel)' },
      { url: 'http://localhost:4000/api', description: 'Local development' },
    ],
    tags: [
      { name: 'Auth',           description: 'Authentication and session management' },
      { name: 'Admin',          description: 'Admin dashboard (Admin only)' },
      { name: 'Students',       description: 'Student account management (Admin only)' },
      { name: 'Courses',        description: 'Course management (Admin only)' },
      { name: 'Enrollments',    description: 'Enrolment management (Admin only)' },
      { name: 'Student Portal', description: 'Self-service endpoints (Student only)' },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Paste the accessToken returned by POST /auth/login',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string', example: 'Error description' },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page:       { type: 'integer', example: 1 },
            limit:      { type: 'integer', example: 10 },
            total:      { type: 'integer', example: 42 },
            totalPages: { type: 'integer', example: 5 },
          },
        },
        User: {
          type: 'object',
          properties: {
            id:        { type: 'string', example: 'clxyz1234' },
            email:     { type: 'string', format: 'email', example: 'alice@example.com' },
            role:      { type: 'string', enum: ['ADMIN', 'STUDENT'] },
            isActive:  { type: 'boolean', example: true },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Student: {
          type: 'object',
          properties: {
            id:            { type: 'string' },
            userId:        { type: 'string' },
            studentNumber: { type: 'string', example: 'STU-0001' },
            fullName:      { type: 'string', example: 'Alice Johnson' },
            phone:         { type: 'string', nullable: true, example: '+1-555-0101' },
            dateOfBirth:   { type: 'string', format: 'date', nullable: true },
            address:       { type: 'string', nullable: true },
            createdAt:     { type: 'string', format: 'date-time' },
            updatedAt:     { type: 'string', format: 'date-time' },
            user:          { $ref: '#/components/schemas/User' },
          },
        },
        Course: {
          type: 'object',
          properties: {
            id:          { type: 'string' },
            courseCode:  { type: 'string', example: 'CS101' },
            courseName:  { type: 'string', example: 'Introduction to Computer Science' },
            description: { type: 'string', nullable: true },
            duration:    { type: 'string', nullable: true, example: '12 weeks' },
            createdAt:   { type: 'string', format: 'date-time' },
            updatedAt:   { type: 'string', format: 'date-time' },
          },
        },
        Enrollment: {
          type: 'object',
          properties: {
            id:         { type: 'string' },
            studentId:  { type: 'string' },
            courseId:   { type: 'string' },
            enrolledAt: { type: 'string', format: 'date-time' },
            student:    { $ref: '#/components/schemas/Student' },
            course:     { $ref: '#/components/schemas/Course' },
          },
        },
        DashboardStats: {
          type: 'object',
          properties: {
            totalStudents:    { type: 'integer' },
            totalCourses:     { type: 'integer' },
            totalEnrollments: { type: 'integer' },
            activeStudents:   { type: 'integer' },
            recentStudents:   { type: 'array', items: { $ref: '#/components/schemas/Student' } },
            recentEnrollments:{ type: 'array', items: { $ref: '#/components/schemas/Enrollment' } },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
