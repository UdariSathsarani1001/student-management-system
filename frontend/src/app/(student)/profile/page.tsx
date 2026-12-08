'use client';

import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { AppShell } from '@/components/layout/AppShell';
import { Input } from '@/components/ui/Input';
import { Button } from '@/components/ui/Button';
import { api } from '@/lib/api';
import { toast } from 'sonner';
import type { StudentProfile } from '@/types';

const schema = z.object({
  fullName:    z.string().min(1, 'Required'),
  phone:       z.string().optional(),
  address:     z.string().optional(),
});

type FormValues = z.infer<typeof schema>;

export default function ProfilePage() {
  const [profile, setProfile] = useState<StudentProfile | null>(null);
  const [loading, setLoading] = useState(false);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(schema),
  });

  useEffect(() => {
    api.get('/student/profile').then(r => {
      setProfile(r.data.data);
      reset({
        fullName: r.data.data.fullName,
        phone:    r.data.data.phone ?? '',
        address:  r.data.data.address ?? '',
      });
    }).catch(() => toast.error('Failed to load profile'));
  }, [reset]);

  async function onSubmit(values: FormValues) {
    setLoading(true);
    try {
      const { data } = await api.patch('/student/profile', values);
      setProfile(data.data);
      toast.success('Profile updated');
    } catch {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  }

  return (
    <AppShell requiredRole="STUDENT">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">My Profile</h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Info panel */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-4">Account Info</h2>
          <dl className="space-y-3 text-sm">
            {[
              ['Student #', profile?.studentNumber],
              ['Email',     profile?.user?.email],
              ['Status',    profile?.user?.isActive ? 'Active' : 'Inactive'],
            ].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b pb-2">
                <dt className="font-medium text-gray-500">{k}</dt>
                <dd className="text-gray-900">{v ?? '—'}</dd>
              </div>
            ))}
          </dl>
        </div>

        {/* Edit form */}
        <div className="bg-white rounded-xl border border-gray-200 p-6 shadow-sm">
          <h2 className="font-semibold text-gray-800 mb-4">Edit Profile</h2>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
            <Input label="Full Name" error={errors.fullName?.message} {...register('fullName')} />
            <Input label="Phone"     error={errors.phone?.message}    {...register('phone')} />
            <Input label="Address"   error={errors.address?.message}  {...register('address')} />
            <Button type="submit" loading={loading} className="w-full">Save Changes</Button>
          </form>
        </div>
      </div>
    </AppShell>
  );
}
