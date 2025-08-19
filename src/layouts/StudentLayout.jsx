import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  HomeIcon,
  ChatBubbleLeftRightIcon,
  QuestionMarkCircleIcon,
  TicketIcon,
  CalendarDaysIcon,
  ClockIcon,
  DocumentArrowDownIcon,
  SpeakerWaveIcon,
  ExclamationTriangleIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  BellIcon
} from '@heroicons/react/24/outline';

const StudentLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/student/dashboard', icon: HomeIcon },
    { name: 'Messages', href: '/student/messages', icon: ChatBubbleLeftRightIcon },
    { name: 'Doubt Forum', href: '/student/forum', icon: QuestionMarkCircleIcon },
    { name: 'Tickets', href: '/student/tickets', icon: TicketIcon },
    { name: 'Appointments', href: '/student/appointments', icon: CalendarDaysIcon },
    { name: 'Timetable', href: '/student/timetable', icon: ClockIcon },
    { name: 'Resources', href: '/student/resources', icon: DocumentArrowDownIcon },
    { name: 'Announcements', href: '/student/announcements', icon: SpeakerWaveIcon },
  ];

  const isActive = (href) => {
    return location.pathname === href || (href === '/student/dashboard' && location.pathname === '/student');
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="flex min-h-screen gradient-bg relative">
      {/* Decorative blurred blobs */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="absolute -top-16 -left-10 w-72 h-72 bg-blue-500/20 blur-3xl rounded-full" />
        <div className="absolute top-1/3 -right-10 w-80 h-80 bg-indigo-500/20 blur-3xl rounded-full" />
        <div className="absolute bottom-0 left-1/4 w-72 h-72 bg-sky-400/10 blur-2xl rounded-full" />
      </div>
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 flex z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 flex flex-col w-64 frosted-sidebar z-50 transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:w-64 shrink-0
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/20">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
              <span className="text-sm font-bold text-white">UB</span>
            </div>
            <span className="ml-2 text-lg font-semibold text-slate-800">UniBridge</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1 rounded-md text-slate-500 hover:text-slate-700 hover:bg-white/40"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* User Info */}
        <div className="px-6 py-4 border-b border-white/20">
          <div className="flex items-center">
            <img
              className="h-10 w-10 rounded-lg object-cover"
              src={user?.avatar || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'}
              alt={user?.name}
            />
            <div className="ml-3">
              <p className="text-sm font-medium text-slate-800">{user?.name}</p>
              <p className="text-xs text-slate-500">{user?.batch} • {user?.year}</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navigation.map((item) => {
            const active = isActive(item.href);
            return (
              <NavLink
                key={item.name}
                to={item.href}
                className={`nav-pill ${active ? 'nav-pill-active' : ''}`}
              >
                <item.icon className="mr-3 h-5 w-5 relative z-10" />
                <span className="relative z-10">{item.name}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* Warnings Section */}
        {user?.warnings && user.warnings.length > 0 && (
          <div className="px-4 py-4 border-t border-white/20">
            <div className="glass-tile bg-yellow-50/60 border border-yellow-200/60">
              <div className="flex items-center">
                <ExclamationTriangleIcon className="h-5 w-5 text-yellow-400 mr-2" />
                <span className="text-sm font-medium text-yellow-800">
                  {user.warnings.length} Warning{user.warnings.length > 1 ? 's' : ''}
                </span>
              </div>
            </div>
          </div>
        )}

        {/* Logout */}
        <div className="px-4 py-4 border-t border-white/20">
          <button
            onClick={handleLogout}
            className="nav-pill w-full text-left hover:bg-red-500/10 hover:text-red-600"
          >
            <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5" />
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Page content (header removed as requested) */}
        <main className="flex-1 relative px-3 sm:px-6 pb-10">          
          <div className="max-w-7xl mx-auto w-full mt-4 space-y-6">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default StudentLayout;
