'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { toast } from 'sonner';
import { BookOpen } from 'lucide-react';
import type { Enrollment } from '@/types';

export default function StudentCoursesPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/student/courses')
      .then(r => setEnrollments(r.data.data))
      .catch(() => toast.error('Failed to load courses'))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell requiredRole="STUDENT">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Courses</h1>

      {loading ? (
        <p className="text-gray-500">Loading…</p>
      ) : enrollments.length === 0 ? (
        <div className="bg-white rounded-xl border border-gray-200 p-10 text-center shadow-sm">
          <BookOpen size={40} className="mx-auto text-gray-300 mb-3" />
          <p className="text-gray-500">You are not enrolled in any courses yet.</p>
        </div>
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {enrollments.map(e => (
            <div key={e.id} className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm hover:shadow-md transition-shadow">
              <div className="flex items-start justify-between mb-3">
                <span className="font-mono text-xs font-semibold text-primary-700 bg-primary-50 px-2 py-1 rounded">
                  {e.course?.courseCode}
                </span>
              </div>
              <h3 className="font-semibold text-gray-900 mb-1">{e.course?.courseName}</h3>
              <p className="text-xs text-gray-500 mb-2">{e.course?.description}</p>
              <div className="flex items-center justify-between text-xs text-gray-400">
                <span>{e.course?.duration}</span>
                <span>Enrolled {formatDate(e.enrolledAt)}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </AppShell>
  );
}
