'use client';

import { useAuth } from '@/context/AuthContext';
import { AppShell } from '@/components/layout/AppShell';
import { User, BookOpen } from 'lucide-react';
import { StatCard } from '@/components/ui/StatCard';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import type { Enrollment } from '@/types';

export default function StudentDashboard() {
  const { user } = useAuth();
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);

  useEffect(() => {
    api.get('/student/courses').then(r => setEnrollments(r.data.data)).catch(() => {});
  }, []);

  return (
    <AppShell requiredRole="STUDENT">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Welcome, {user?.student?.fullName ?? 'Student'}!</h1>
        <p className="text-gray-500 text-sm">{user?.student?.studentNumber}</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-8">
        <StatCard title="Enrolled Courses" value={enrollments.length} icon={<BookOpen size={22} />} color="bg-purple-50 text-purple-600" />
        <StatCard title="Student Number" value={user?.student?.studentNumber ?? '—'} icon={<User size={22} />} color="bg-blue-50 text-blue-600" />
      </div>

      <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
        <h2 className="font-semibold text-gray-800 mb-4">My Courses</h2>
        {enrollments.length === 0 ? (
          <p className="text-gray-500 text-sm">You are not enrolled in any courses yet.</p>
        ) : (
          <ul className="space-y-2">
            {enrollments.map(e => (
              <li key={e.id} className="flex justify-between items-center border rounded-lg px-4 py-3">
                <div>
                  <p className="font-medium">{e.course?.courseName}</p>
                  <p className="text-xs text-gray-500">{e.course?.courseCode} · {e.course?.duration}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </AppShell>
  );
}
