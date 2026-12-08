export type Role = 'ADMIN' | 'STUDENT';

export interface User {
  id: string;
  email: string;
  role: Role;
  isActive: boolean;
  createdAt: string;
  student?: StudentProfile | null;
}

export interface StudentProfile {
  id: string;
  userId: string;
  studentNumber: string;
  fullName: string;
  phone?: string | null;
  dateOfBirth?: string | null;
  address?: string | null;
  createdAt: string;
  updatedAt: string;
  user?: Pick<User, 'id' | 'email' | 'role' | 'isActive' | 'createdAt'>;
}

export interface Course {
  id: string;
  courseCode: string;
  courseName: string;
  description?: string | null;
  duration?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface Enrollment {
  id: string;
  studentId: string;
  courseId: string;
  enrolledAt: string;
  student?: StudentProfile;
  course?: Course;
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PaginatedResponse<T> {
  success: boolean;
  data: T[];
  pagination: PaginationMeta;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export interface DashboardStats {
  totalStudents: number;
  totalCourses: number;
  totalEnrollments: number;
  activeStudents: number;
  recentStudents: StudentProfile[];
  recentEnrollments: Enrollment[];
}
