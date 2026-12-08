'use client';

import React from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import type { StudentProfile } from '@/types';

const createSchema = z.object({
  email:    z.string().email('Invalid email'),
  password: z.string().min(8, 'At least 8 characters'),
  fullName: z.string().min(1, 'Required'),
  phone:    z.string().optional(),
  address:  z.string().optional(),
});

const editSchema = z.object({
  fullName: z.string().min(1, 'Required'),
  phone:    z.string().optional(),
  address:  z.string().optional(),
  isActive: z.boolean().optional(),
});

type CreateFormValues = z.infer<typeof createSchema>;
type EditFormValues   = z.infer<typeof editSchema>;

interface CreateProps {
  mode: 'create';
  onSubmit: (data: CreateFormValues) => Promise<void>;
  loading: boolean;
}

interface EditProps {
  mode: 'edit';
  student: StudentProfile;
  onSubmit: (data: EditFormValues) => Promise<void>;
  loading: boolean;
}

type StudentFormProps = CreateProps | EditProps;

export function StudentForm(props: StudentFormProps) {
  if (props.mode === 'create') {
    return <CreateForm {...props} />;
  }
  return <EditForm {...props} />;
}

function CreateForm({ onSubmit, loading }: CreateProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<CreateFormValues>({
    resolver: zodResolver(createSchema),
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Full Name"  error={errors.fullName?.message}  {...register('fullName')} />
      <Input label="Email"      type="email" error={errors.email?.message} {...register('email')} />
      <Input label="Password"   type="password" error={errors.password?.message} {...register('password')} />
      <Input label="Phone"      error={errors.phone?.message}    {...register('phone')} />
      <Input label="Address"    error={errors.address?.message}  {...register('address')} />
      <Button type="submit" loading={loading} className="w-full">Create Student</Button>
    </form>
  );
}

function EditForm({ student, onSubmit, loading }: EditProps) {
  const { register, handleSubmit, formState: { errors } } = useForm<EditFormValues>({
    resolver: zodResolver(editSchema),
    defaultValues: {
      fullName: student.fullName,
      phone:    student.phone ?? '',
      address:  student.address ?? '',
      isActive: student.user?.isActive,
    },
  });
  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <Input label="Full Name" error={errors.fullName?.message} {...register('fullName')} />
      <Input label="Phone"     error={errors.phone?.message}    {...register('phone')} />
      <Input label="Address"   error={errors.address?.message}  {...register('address')} />
      <label className="flex items-center gap-2 text-sm text-gray-700">
        <input type="checkbox" {...register('isActive')} className="rounded" />
        Active account
      </label>
      <Button type="submit" loading={loading} className="w-full">Save Changes</Button>
    </form>
  );
}
