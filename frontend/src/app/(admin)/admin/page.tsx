'use client';

import { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { StatCard } from '@/components/ui/StatCard';
import { api } from '@/lib/api';
import { formatDate } from '@/lib/utils';
import { Users, BookOpen, ClipboardList, UserCheck } from 'lucide-react';
import type { DashboardStats } from '@/types';

export default function AdminDashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/admin/dashboard')
      .then(r => setStats(r.data.data))
      .catch(console.error)
      .finally(() => setLoading(false));
  }, []);

  return (
    <AppShell requiredRole="ADMIN">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Dashboard</h1>
        <p className="text-gray-500 text-sm">Welcome back, Admin</p>
      </div>

      {loading ? (
        <div className="text-gray-500">Loading…</div>
      ) : stats ? (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <StatCard title="Total Students"    value={stats.totalStudents}    icon={<Users size={22} />} color="bg-blue-50 text-blue-600" />
            <StatCard title="Active Students"   value={stats.activeStudents}   icon={<UserCheck size={22} />} color="bg-green-50 text-green-600" />
            <StatCard title="Total Courses"     value={stats.totalCourses}     icon={<BookOpen size={22} />} color="bg-purple-50 text-purple-600" />
            <StatCard title="Total Enrollments" value={stats.totalEnrollments} icon={<ClipboardList size={22} />} color="bg-orange-50 text-orange-600" />
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <h2 className="font-semibold text-gray-800 mb-4">Recent Students</h2>
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b"><th className="pb-2">Name</th><th className="pb-2">Joined</th></tr></thead>
                <tbody>
                  {stats.recentStudents.map(s => (
                    <tr key={s.id} className="border-b last:border-0">
                      <td className="py-2 font-medium">{s.fullName}</td>
                      <td className="py-2 text-gray-500">{formatDate(s.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="bg-white rounded-xl border border-gray-200 p-5 shadow-sm">
              <h2 className="font-semibold text-gray-800 mb-4">Recent Enrollments</h2>
              <table className="w-full text-sm">
                <thead><tr className="text-left text-gray-500 border-b"><th className="pb-2">Student</th><th className="pb-2">Course</th></tr></thead>
                <tbody>
                  {stats.recentEnrollments.map(e => (
                    <tr key={e.id} className="border-b last:border-0">
                      <td className="py-2 font-medium">{e.student?.fullName}</td>
                      <td className="py-2 text-gray-500">{e.course?.courseCode}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      ) : (
        <div className="text-red-500">Failed to load dashboard</div>
      )}
    </AppShell>
  );
}
