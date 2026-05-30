import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard, Users, BedDouble, Receipt, MessageSquareWarning,
  CalendarCheck, Bell, User, LogOut, Menu, Building2,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';
import { ThemeSwitcher } from './ui.jsx';

const ADMIN_LINKS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/rooms', label: 'Rooms', icon: BedDouble },
  { to: '/admin/fees', label: 'Fees', icon: Receipt },
  { to: '/admin/complaints', label: 'Complaints', icon: MessageSquareWarning },
  { to: '/admin/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/admin/notifications', label: 'Notifications', icon: Bell },
];

const STUDENT_LINKS = [
  { to: '/app', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/app/room', label: 'My Room', icon: BedDouble },
  { to: '/app/fees', label: 'My Fees', icon: Receipt },
  { to: '/app/complaints', label: 'Complaints', icon: MessageSquareWarning },
  { to: '/app/attendance', label: 'Attendance', icon: CalendarCheck },
  { to: '/app/notifications', label: 'Notices', icon: Bell },
  { to: '/app/profile', label: 'Profile', icon: User },
];

export default function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const links = user.role === 'admin' ? ADMIN_LINKS : STUDENT_LINKS;

  function handleLogout() {
    logout();
    navigate('/login');
  }

  return (
    <div className="flex h-full bg-bg">
      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-40 w-64 transform border-r border-line bg-surface transition-transform lg:static lg:translate-x-0 ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center gap-2 border-b border-line px-5">
          <Building2 className="text-primary" />
          <span className="font-display text-lg font-bold text-fg">HostelMS</span>
        </div>
        <nav className="space-y-1 p-3">
          {links.map(({ to, label, icon: Icon, end }) => (
            <NavLink
              key={to}
              to={to}
              end={end}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-3 rounded-card px-3 py-2.5 text-sm font-medium transition ${
                  isActive
                    ? 'bg-primary-soft text-primary'
                    : 'text-fg-soft hover:bg-subtle'
                }`
              }
            >
              <Icon size={18} />
              {label}
            </NavLink>
          ))}
        </nav>
      </aside>

      {/* Backdrop on mobile */}
      {open && (
        <div className="fixed inset-0 z-30 bg-black/40 lg:hidden" onClick={() => setOpen(false)} />
      )}

      {/* Main area */}
      <div className="flex flex-1 flex-col overflow-hidden">
        <header className="flex h-16 items-center justify-between border-b border-line bg-surface px-4">
          <button className="lg:hidden text-fg" onClick={() => setOpen(true)}>
            <Menu />
          </button>
          <div className="hidden lg:block">
            <span className="badge bg-primary-soft text-primary">
              {user.role === 'admin' ? 'Administrator' : 'Student'}
            </span>
          </div>
          <div className="flex items-center gap-3">
            <ThemeSwitcher />
            <div className="text-right">
              <div className="text-sm font-medium leading-tight text-fg">{user.name}</div>
              <div className="text-xs text-muted">{user.email}</div>
            </div>
            <button onClick={handleLogout} className="btn-ghost !p-2" title="Logout">
              <LogOut size={18} />
            </button>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
