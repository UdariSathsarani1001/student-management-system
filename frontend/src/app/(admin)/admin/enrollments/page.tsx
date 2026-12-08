'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Plus, Trash2 } from 'lucide-react';
import { formatDate } from '@/lib/utils';
import type { Enrollment, PaginationMeta, StudentProfile, Course } from '@/types';
import { AxiosError } from 'axios';

export default function EnrollmentsPage() {
  const [enrollments, setEnrollments] = useState<Enrollment[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [selStudent, setSelStudent] = useState('');
  const [selCourse, setSelCourse] = useState('');
  const [formLoading, setFormLoading] = useState(false);

  const fetchEnrollments = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/enrollments', { params: { page, limit: 10 } });
      setEnrollments(data.data);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load enrollments');
    } finally {
      setLoading(false);
    }
  }, [page]);

  useEffect(() => { fetchEnrollments(); }, [fetchEnrollments]);

  async function openCreateModal() {
    const [sRes, cRes] = await Promise.all([
      api.get('/students', { params: { limit: 100 } }),
      api.get('/courses', { params: { limit: 100 } }),
    ]);
    setStudents(sRes.data.data);
    setCourses(cRes.data.data);
    setSelStudent('');
    setSelCourse('');
    setCreateOpen(true);
  }

  async function handleCreate() {
    if (!selStudent || !selCourse) { toast.error('Select a student and a course'); return; }
    setFormLoading(true);
    try {
      await api.post('/enrollments', { studentId: selStudent, courseId: selCourse });
      toast.success('Enrollment created');
      setCreateOpen(false);
      fetchEnrollments();
    } catch (e) {
      const err = e as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message ?? 'Failed to enroll');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(enrollment: Enrollment) {
    if (!confirm('Remove this enrollment?')) return;
    try {
      await api.delete(`/enrollments/${enrollment.id}`);
      toast.success('Enrollment removed');
      fetchEnrollments();
    } catch {
      toast.error('Failed to remove enrollment');
    }
  }

  return (
    <AppShell requiredRole="ADMIN">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Enrollments</h1>
          <p className="text-sm text-gray-500">{pagination.total} total enrollments</p>
        </div>
        <Button onClick={openCreateModal}><Plus size={16} className="mr-1" /> Enroll Student</Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        {loading ? (
          <p className="p-6 text-gray-500">Loading…</p>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-left text-gray-500 border-b bg-gray-50">
                    <th className="px-4 py-3 font-medium">Student</th>
                    <th className="px-4 py-3 font-medium">Student #</th>
                    <th className="px-4 py-3 font-medium">Course</th>
                    <th className="px-4 py-3 font-medium">Code</th>
                    <th className="px-4 py-3 font-medium">Enrolled</th>
                    <th className="px-4 py-3 font-medium">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {enrollments.length === 0 ? (
                    <tr><td colSpan={6} className="px-4 py-6 text-center text-gray-500">No enrollments found.</td></tr>
                  ) : enrollments.map(e => (
                    <tr key={e.id} className="border-b hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium">{e.student?.fullName}</td>
                      <td className="px-4 py-3 font-mono text-xs">{e.student?.studentNumber}</td>
                      <td className="px-4 py-3">{e.course?.courseName}</td>
                      <td className="px-4 py-3 font-mono font-semibold text-primary-700">{e.course?.courseCode}</td>
                      <td className="px-4 py-3 text-gray-500">{formatDate(e.enrolledAt)}</td>
                      <td className="px-4 py-3">
                        <Button size="sm" variant="danger" onClick={() => handleDelete(e)}><Trash2 size={14} /></Button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {pagination.total > 0 && (
              <Pagination page={page} totalPages={pagination.totalPages} total={pagination.total} limit={pagination.limit} onPage={setPage} />
            )}
          </>
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Enroll a Student">
        <div className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Student</label>
            <select
              value={selStudent}
              onChange={e => setSelStudent(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="">— select student —</option>
              {students.map(s => (
                <option key={s.id} value={s.id}>{s.fullName} ({s.studentNumber})</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1">Course</label>
            <select
              value={selCourse}
              onChange={e => setSelCourse(e.target.value)}
              className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            >
              <option value="">— select course —</option>
              {courses.map(c => (
                <option key={c.id} value={c.id}>{c.courseCode} — {c.courseName}</option>
              ))}
            </select>
          </div>
          <Button onClick={handleCreate} loading={formLoading} className="w-full">Enroll</Button>
        </div>
      </Modal>
    </AppShell>
  );
}
