'use client';

import React from 'react';
import { Badge } from '@/components/ui/Badge';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';
import { Pencil, Trash2, Eye } from 'lucide-react';
import type { StudentProfile } from '@/types';

interface Props {
  students: StudentProfile[];
  onView?: (s: StudentProfile) => void;
  onEdit?: (s: StudentProfile) => void;
  onDelete?: (s: StudentProfile) => void;
}

export function StudentTable({ students, onView, onEdit, onDelete }: Props) {
  if (students.length === 0) {
    return <p className="text-gray-500 text-sm py-6 text-center">No students found.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500 border-b bg-gray-50">
            <th className="px-4 py-3 font-medium">Student #</th>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Email</th>
            <th className="px-4 py-3 font-medium">Status</th>
            <th className="px-4 py-3 font-medium">Joined</th>
            <th className="px-4 py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {students.map((s) => (
            <tr key={s.id} className="border-b hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3 font-mono text-xs">{s.studentNumber}</td>
              <td className="px-4 py-3 font-medium">{s.fullName}</td>
              <td className="px-4 py-3 text-gray-600">{s.user?.email}</td>
              <td className="px-4 py-3">
                <Badge variant={s.user?.isActive ? 'green' : 'red'}>
                  {s.user?.isActive ? 'Active' : 'Inactive'}
                </Badge>
              </td>
              <td className="px-4 py-3 text-gray-500">{formatDate(s.createdAt)}</td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  {onView && <Button size="sm" variant="ghost" onClick={() => onView(s)}><Eye size={14} /></Button>}
                  {onEdit && <Button size="sm" variant="secondary" onClick={() => onEdit(s)}><Pencil size={14} /></Button>}
                  {onDelete && <Button size="sm" variant="danger" onClick={() => onDelete(s)}><Trash2 size={14} /></Button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
