'use client';

import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { useAuth } from '@/context/AuthContext';
import {
  LayoutDashboard,
  Users,
  BookOpen,
  ClipboardList,
  User,
  LogOut,
  GraduationCap,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { toast } from 'sonner';

const adminLinks = [
  { href: '/admin',                   label: 'Dashboard',   icon: LayoutDashboard },
  { href: '/admin/students',          label: 'Students',    icon: Users },
  { href: '/admin/courses',           label: 'Courses',     icon: BookOpen },
  { href: '/admin/enrollments',       label: 'Enrollments', icon: ClipboardList },
];

const studentLinks = [
  { href: '/student',                 label: 'Dashboard',  icon: LayoutDashboard },
  { href: '/student/profile',         label: 'My Profile', icon: User },
  { href: '/student/courses',         label: 'My Courses', icon: BookOpen },
];

export function Sidebar() {
  const { user, logout } = useAuth();
  const pathname = usePathname();
  const router = useRouter();

  const links = user?.role === 'ADMIN' ? adminLinks : studentLinks;

  async function handleLogout() {
    await logout();
    toast.success('Logged out');
    router.push('/login');
  }

  return (
    <aside className="flex flex-col w-64 min-h-screen bg-primary-900 text-white">
      {/* Logo */}
      <div className="flex items-center gap-2 px-6 py-5 border-b border-primary-700">
        <GraduationCap size={28} className="text-primary-100" />
        <span className="font-bold text-lg">SMS</span>
      </div>

      {/* Nav links */}
      <nav className="flex-1 px-4 py-4 space-y-1">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            className={cn(
              'flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors',
              pathname === href || pathname.startsWith(href + '/')
                ? 'bg-primary-700 text-white'
                : 'text-primary-200 hover:bg-primary-800 hover:text-white',
            )}
          >
            <Icon size={18} />
            {label}
          </Link>
        ))}
      </nav>

      {/* User / logout */}
      <div className="px-4 py-4 border-t border-primary-700">
        <div className="text-xs text-primary-300 mb-1">Signed in as</div>
        <div className="text-sm font-medium truncate">{user?.email}</div>
        <div className="text-xs text-primary-300 capitalize">{user?.role?.toLowerCase()}</div>
        <button
          onClick={handleLogout}
          className="mt-3 flex items-center gap-2 text-sm text-primary-200 hover:text-white transition-colors"
        >
          <LogOut size={16} />
          Logout
        </button>
      </div>
    </aside>
  );
}
