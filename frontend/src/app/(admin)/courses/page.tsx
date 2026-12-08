'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { CourseTable } from '@/components/tables/CourseTable';
import { CourseForm } from '@/components/forms/CourseForm';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Plus, Search } from 'lucide-react';
import type { Course, PaginationMeta } from '@/types';
import { AxiosError } from 'axios';

export default function CoursesPage() {
  const [courses, setCourses] = useState<Course[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<Course | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const fetchCourses = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/courses', { params: { page, limit: 10, search: search || undefined } });
      setCourses(data.data);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load courses');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchCourses(); }, [fetchCourses]);

  async function handleCreate(formData: { courseCode: string; courseName: string; description?: string; duration?: string }) {
    setFormLoading(true);
    try {
      await api.post('/courses', formData);
      toast.success('Course created');
      setCreateOpen(false);
      fetchCourses();
    } catch (e) {
      const err = e as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message ?? 'Failed to create course');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleEdit(formData: { courseCode?: string; courseName?: string; description?: string; duration?: string }) {
    if (!editTarget) return;
    setFormLoading(true);
    try {
      await api.patch(`/courses/${editTarget.id}`, formData);
      toast.success('Course updated');
      setEditTarget(null);
      fetchCourses();
    } catch (e) {
      const err = e as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message ?? 'Failed to update course');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(course: Course) {
    if (!confirm(`Delete course "${course.courseName}"? All enrollments must be removed first.`)) return;
    try {
      await api.delete(`/courses/${course.id}`);
      toast.success('Course deleted');
      fetchCourses();
    } catch (e) {
      const err = e as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message ?? 'Failed to delete course');
    }
  }

  return (
    <AppShell requiredRole="ADMIN">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Courses</h1>
          <p className="text-sm text-gray-500">{pagination.total} total courses</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus size={16} className="mr-1" /> Add Course</Button>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-4 p-4">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            placeholder="Search courses…"
            value={search}
            onChange={e => { setSearch(e.target.value); setPage(1); }}
          />
        </div>
      </div>

      <div className="bg-white rounded-xl border border-gray-200 shadow-sm">
        {loading ? (
          <p className="p-6 text-gray-500">Loading…</p>
        ) : (
          <>
            <CourseTable courses={courses} onEdit={setEditTarget} onDelete={handleDelete} />
            {pagination.total > 0 && (
              <Pagination page={page} totalPages={pagination.totalPages} total={pagination.total} limit={pagination.limit} onPage={setPage} />
            )}
          </>
        )}
      </div>

      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add New Course">
        <CourseForm onSubmit={handleCreate} loading={formLoading} />
      </Modal>

      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Course">
        {editTarget && <CourseForm course={editTarget} onSubmit={handleEdit} loading={formLoading} />}
      </Modal>
    </AppShell>
  );
}
