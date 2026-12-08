import swaggerJsdoc from 'swagger-jsdoc';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'Student Management System API',
      version: '1.0.0',
      description: 'REST API for the YMBA FutureGen Student Management System assessment.',
      contact: { name: 'YMBA FutureGen Assessment' },
    },
    servers: [{ url: '/api', description: 'API base path' }],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
        },
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            message: { type: 'string' },
          },
        },
        Pagination: {
          type: 'object',
          properties: {
            page:       { type: 'integer' },
            limit:      { type: 'integer' },
            total:      { type: 'integer' },
            totalPages: { type: 'integer' },
          },
        },
        User: {
          type: 'object',
          properties: {
            id:        { type: 'string' },
            email:     { type: 'string', format: 'email' },
            role:      { type: 'string', enum: ['ADMIN', 'STUDENT'] },
            isActive:  { type: 'boolean' },
            createdAt: { type: 'string', format: 'date-time' },
          },
        },
        Student: {
          type: 'object',
          properties: {
            id:            { type: 'string' },
            userId:        { type: 'string' },
            studentNumber: { type: 'string' },
            fullName:      { type: 'string' },
            phone:         { type: 'string', nullable: true },
            dateOfBirth:   { type: 'string', format: 'date', nullable: true },
            address:       { type: 'string', nullable: true },
            createdAt:     { type: 'string', format: 'date-time' },
            updatedAt:     { type: 'string', format: 'date-time' },
            user: { $ref: '#/components/schemas/User' },
          },
        },
        Course: {
          type: 'object',
          properties: {
            id:          { type: 'string' },
            courseCode:  { type: 'string' },
            courseName:  { type: 'string' },
            description: { type: 'string', nullable: true },
            duration:    { type: 'string', nullable: true },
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
            student: { $ref: '#/components/schemas/Student' },
            course:  { $ref: '#/components/schemas/Course' },
          },
        },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ['./src/routes/*.ts'],
};

export const swaggerSpec = swaggerJsdoc(options);
