'use client';

import React from 'react';
import { Button } from '@/components/ui/Button';
import { formatDate } from '@/lib/utils';
import { Pencil, Trash2 } from 'lucide-react';
import type { Course } from '@/types';

interface Props {
  courses: Course[];
  onEdit?: (c: Course) => void;
  onDelete?: (c: Course) => void;
}

export function CourseTable({ courses, onEdit, onDelete }: Props) {
  if (courses.length === 0) {
    return <p className="text-gray-500 text-sm py-6 text-center">No courses found.</p>;
  }

  return (
    <div className="overflow-x-auto">
      <table className="w-full text-sm">
        <thead>
          <tr className="text-left text-gray-500 border-b bg-gray-50">
            <th className="px-4 py-3 font-medium">Code</th>
            <th className="px-4 py-3 font-medium">Name</th>
            <th className="px-4 py-3 font-medium">Duration</th>
            <th className="px-4 py-3 font-medium">Created</th>
            <th className="px-4 py-3 font-medium">Actions</th>
          </tr>
        </thead>
        <tbody>
          {courses.map((c) => (
            <tr key={c.id} className="border-b hover:bg-gray-50 transition-colors">
              <td className="px-4 py-3 font-mono font-semibold text-primary-700">{c.courseCode}</td>
              <td className="px-4 py-3 font-medium">{c.courseName}</td>
              <td className="px-4 py-3 text-gray-500">{c.duration ?? '—'}</td>
              <td className="px-4 py-3 text-gray-500">{formatDate(c.createdAt)}</td>
              <td className="px-4 py-3">
                <div className="flex gap-2">
                  {onEdit && <Button size="sm" variant="secondary" onClick={() => onEdit(c)}><Pencil size={14} /></Button>}
                  {onDelete && <Button size="sm" variant="danger" onClick={() => onDelete(c)}><Trash2 size={14} /></Button>}
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
