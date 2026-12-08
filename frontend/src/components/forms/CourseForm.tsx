'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { Course } from '@/types';

const schema = z.object({
  courseCode:  z.string().min(1, 'Required'),
  courseName:  z.string().min(1, 'Required'),
  description: z.string().optional(),
  duration:    z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

interface Props {
  course?: Course;
  onSubmit: (data: FormValues) => Promise<void>;
  loading: boolean;
}

export function CourseForm({ course, onSubmit, loading }: Props) {
  const { register, handleSubmit, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
    defaultValues: course ? {
      courseCode:  course.courseCode,
      courseName:  course.courseName,
      description: course.description ?? '',
      duration:    course.duration ?? '',
    } : {},
  });

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Course Code" error={errors.courseCode?.message}  {...register('courseCode')} />
      <Input label="Course Name" error={errors.courseName?.message}  {...register('courseName')} />
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
        <textarea
          {...register('description')}
          rows={3}
          className="w-full rounded-lg border border-gray-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-1 focus:ring-primary-500"
        />
      </div>
      <Input label="Duration (e.g. 10 weeks)" {...register('duration')} />
      <Button type="submit" loading={loading} className="w-full">
        {course ? 'Save Changes' : 'Create Course'}
      </Button>
    </form>
  );
}
