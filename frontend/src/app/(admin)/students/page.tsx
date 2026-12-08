'use client';

import { useCallback, useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { StudentTable } from '@/components/tables/StudentTable';
import { StudentForm } from '@/components/forms/StudentForm';
import { Pagination } from '@/components/ui/Pagination';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import { Plus, Search } from 'lucide-react';
import type { StudentProfile, PaginationMeta } from '@/types';
import { AxiosError } from 'axios';

export default function StudentsPage() {
  const [students, setStudents] = useState<StudentProfile[]>([]);
  const [pagination, setPagination] = useState<PaginationMeta>({ page: 1, limit: 10, total: 0, totalPages: 0 });
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [createOpen, setCreateOpen] = useState(false);
  const [editTarget, setEditTarget] = useState<StudentProfile | null>(null);
  const [viewTarget, setViewTarget] = useState<StudentProfile | null>(null);
  const [formLoading, setFormLoading] = useState(false);

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get('/students', { params: { page, limit: 10, search: search || undefined } });
      setStudents(data.data);
      setPagination(data.pagination);
    } catch {
      toast.error('Failed to load students');
    } finally {
      setLoading(false);
    }
  }, [page, search]);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  async function handleCreate(formData: { email: string; password: string; fullName: string; phone?: string; address?: string }) {
    setFormLoading(true);
    try {
      await api.post('/students', formData);
      toast.success('Student created');
      setCreateOpen(false);
      fetchStudents();
    } catch (e) {
      const err = e as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message ?? 'Failed to create student');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleEdit(formData: { fullName: string; phone?: string; address?: string; isActive?: boolean }) {
    if (!editTarget) return;
    setFormLoading(true);
    try {
      await api.patch(`/students/${editTarget.id}`, formData);
      toast.success('Student updated');
      setEditTarget(null);
      fetchStudents();
    } catch (e) {
      const err = e as AxiosError<{ message: string }>;
      toast.error(err.response?.data?.message ?? 'Failed to update student');
    } finally {
      setFormLoading(false);
    }
  }

  async function handleDelete(student: StudentProfile) {
    if (!confirm(`Delete ${student.fullName}? This will remove their account and all enrollments.`)) return;
    try {
      await api.delete(`/students/${student.id}`);
      toast.success('Student deleted');
      fetchStudents();
    } catch {
      toast.error('Failed to delete student');
    }
  }

  return (
    <AppShell requiredRole="ADMIN">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Students</h1>
          <p className="text-sm text-gray-500">{pagination.total} total students</p>
        </div>
        <Button onClick={() => setCreateOpen(true)}><Plus size={16} className="mr-1" /> Add Student</Button>
      </div>

      {/* Search */}
      <div className="bg-white rounded-xl border border-gray-200 shadow-sm mb-4 p-4">
        <div className="relative max-w-sm">
          <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            className="w-full pl-9 pr-3 py-2 rounded-lg border border-gray-300 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
            placeholder="Search by name, email or number…"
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
            <StudentTable students={students} onView={setViewTarget} onEdit={setEditTarget} onDelete={handleDelete} />
            {pagination.total > 0 && (
              <Pagination
                page={page}
                totalPages={pagination.totalPages}
                total={pagination.total}
                limit={pagination.limit}
                onPage={setPage}
              />
            )}
          </>
        )}
      </div>

      {/* Create modal */}
      <Modal open={createOpen} onClose={() => setCreateOpen(false)} title="Add New Student">
        <StudentForm mode="create" onSubmit={handleCreate} loading={formLoading} />
      </Modal>

      {/* Edit modal */}
      <Modal open={!!editTarget} onClose={() => setEditTarget(null)} title="Edit Student">
        {editTarget && <StudentForm mode="edit" student={editTarget} onSubmit={handleEdit} loading={formLoading} />}
      </Modal>

      {/* View modal */}
      <Modal open={!!viewTarget} onClose={() => setViewTarget(null)} title="Student Details">
        {viewTarget && (
          <dl className="space-y-3 text-sm">
            {[
              ['Student #', viewTarget.studentNumber],
              ['Full Name', viewTarget.fullName],
              ['Email', viewTarget.user?.email],
              ['Phone', viewTarget.phone ?? '—'],
              ['Address', viewTarget.address ?? '—'],
              ['Status', viewTarget.user?.isActive ? 'Active' : 'Inactive'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b pb-2">
                <dt className="font-medium text-gray-500">{k}</dt>
                <dd className="text-gray-900">{v}</dd>
              </div>
            ))}
          </dl>
        )}
      </Modal>
    </AppShell>
  );
}
